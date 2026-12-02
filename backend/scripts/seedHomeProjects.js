/**
 * Popula a coleção ProjetosHome ("Projetos em Destaque" da página inicial).
 *
 *   npm run seed:home-projects              → insere os que faltam e atualiza os existentes
 *   npm run seed:home-projects -- --replace → apaga a coleção e insere só esta lista
 *   npm run seed:home-projects -- --dry-run → só mostra o que faria, sem gravar
 *
 * O conteúdo vem de backend/data/homeProjects.js e o casamento é feito por
 * `title`. Capas enviadas pelo modo administrador (campo screenshot) nunca são
 * apagadas por este script, a não ser com --replace.
 */
require('../config/env');
const mongoose = require('mongoose');
const { connectDatabase } = require('../config/database');
const HomeProject = require('../models/homeProjectModel');
const HOME_PROJECTS = require('../data/homeProjects');

const flags = process.argv.slice(2);
const shouldReplace = flags.includes('--replace');
const isDryRun = flags.includes('--dry-run');

const listCurrent = async () => {
    const existing = await HomeProject.find().select('title order').sort({ order: 1 }).lean();
    console.log(`\n📋 A coleção "${HomeProject.collection.collectionName}" tem ${existing.length} projeto(s) hoje:`);
    existing.forEach((project) => console.log(`   ${project.order}. ${project.title}`));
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

    if (isDryRun) {
        console.log('\n🔍 --dry-run: nada foi gravado.');
        console.log(`   ${shouldReplace ? 'Apagaria' : 'Manteria'} os ${existing.length} projeto(s) acima.`);
        console.log(`   Gravaria estes ${HOME_PROJECTS.length}:`);
        HOME_PROJECTS.forEach((project) => console.log(`   ${project.order}. ${project.title} — ${project.image}`));
        return;
    }

    if (shouldReplace) {
        const { deletedCount } = await HomeProject.deleteMany({});
        console.log(`\n🗑️  ${deletedCount} projeto(s) removido(s).`);
        await HomeProject.insertMany(HOME_PROJECTS);
        console.log(`✅ ${HOME_PROJECTS.length} projeto(s) inserido(s).`);
    } else {
        let inseridos = 0;
        let atualizados = 0;

        for (const project of HOME_PROJECTS) {
            const result = await HomeProject.updateOne({ title: project.title }, { $set: project }, { upsert: true });
            if (result.upsertedCount) inseridos += 1;
            else if (result.modifiedCount) atualizados += 1;
        }

        console.log(`\n✅ ${inseridos} inserido(s), ${atualizados} atualizado(s).`);
    }

    await listCurrent();
};

run()
    .catch((error) => {
        console.error('\n❌ Falha ao popular os projetos da home:', error.message);
        process.exitCode = 1;
    })
    .finally(() => mongoose.connection.close());
