/**
 * Popula a coleção de projetos do MongoDB.
 *
 *   npm run seed:projects              → insere os que faltam e atualiza os existentes
 *   npm run seed:projects -- --replace → apaga a coleção e insere só esta lista
 *   npm run seed:projects -- --dry-run → só mostra o que faria, sem gravar
 *   npm run seed:projects -- --only-images → atualiza só o campo image dos
 *                                            projetos que já existem (não mexe
 *                                            em textos editados no Atlas)
 *
 * O casamento é feito por `title`: rodar duas vezes não duplica nada.
 */
require('../config/env');
const mongoose = require('mongoose');
const { connectDatabase } = require('../config/database');
const Project = require('../models/projectModel');

// A lista fica em backend/data/projects.js (o painel /admin usa a mesma).
const PROJECTS = require('../data/projects');

const flags = process.argv.slice(2);
const shouldReplace = flags.includes('--replace');
const isDryRun = flags.includes('--dry-run');
const onlyImages = flags.includes('--only-images');

/** Atualiza só a capa padrão (image) de projetos já existentes, casando por title. */
const updateImagesOnly = async (existing) => {
    let atualizados = 0;
    for (const project of PROJECTS) {
        const current = existing.find((item) => item.title === project.title);
        if (!current) {
            console.log(`   – ${project.title}: não está no banco, ignorado`);
            continue;
        }
        if (current.image === project.image) {
            continue;
        }
        console.log(`   • ${project.title}: ${current.image || '(sem imagem)'} → ${project.image}`);
        if (!isDryRun) {
            await Project.updateOne({ _id: current._id }, { $set: { image: project.image } });
        }
        atualizados += 1;
    }
    console.log(`\n${isDryRun ? '🔍 --dry-run: atualizaria' : '✅ Atualizada(s)'} ${atualizados} imagem(ns).`);
};

const listCurrent = async () => {
    const existing = await Project.find().select('title category status image').lean();
    console.log(`\n📋 A coleção "${Project.collection.collectionName}" tem ${existing.length} projeto(s) hoje:`);
    existing.forEach((project) => console.log(`   • ${project.title}`));
    return existing;
};

const run = async () => {
    const connection = await connectDatabase();
    if (!connection) {
        console.error('\n❌ Sem conexão com o MongoDB. Confira MONGO_URI no .env e o Network Access do Atlas.');
        process.exitCode = 1;
        return;
    }

    const existing = await listCurrent();

    if (onlyImages) {
        console.log('\n🖼️  --only-images: atualizando só as capas.');
        await updateImagesOnly(existing);
        return;
    }

    if (isDryRun) {
        console.log(`\n🔍 --dry-run: nada foi gravado.`);
        console.log(`   ${shouldReplace ? 'Apagaria' : 'Manteria'} os ${existing.length} projeto(s) acima.`);
        console.log(`   Gravaria estes ${PROJECTS.length}:`);
        PROJECTS.forEach((project) => console.log(`   • ${project.title}`));
        return;
    }

    if (shouldReplace) {
        const { deletedCount } = await Project.deleteMany({});
        console.log(`\n🗑️  ${deletedCount} projeto(s) removido(s).`);
        await Project.insertMany(PROJECTS);
        console.log(`✅ ${PROJECTS.length} projeto(s) inserido(s).`);
    } else {
        let inseridos = 0;
        let atualizados = 0;

        for (const project of PROJECTS) {
            const result = await Project.updateOne(
                { title: project.title },
                { $set: project },
                { upsert: true }
            );

            if (result.upsertedCount) {
                inseridos += 1;
            } else if (result.modifiedCount) {
                atualizados += 1;
            }
        }

        console.log(`\n✅ ${inseridos} inserido(s), ${atualizados} atualizado(s).`);

        const orfaos = existing.filter((item) => !PROJECTS.some((project) => project.title === item.title));
        if (orfaos.length) {
            console.log(`\n⚠️  Estes projetos antigos continuam no banco e vão aparecer no site:`);
            orfaos.forEach((item) => console.log(`   • ${item.title}`));
            console.log(`   Para começar do zero apenas com a lista nova, rode com --replace.`);
        }
    }

    await listCurrent();
};

run()
    .catch((error) => {
        console.error('\n❌ Falha ao popular os projetos:', error.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.connection.close());
