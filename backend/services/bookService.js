const bookRepository = require('../repositories/bookRepository');
const { createImageService } = require('./imageService');

const images = createImageService(bookRepository, { basePath: '/api/books', notFoundMessage: 'Livro não encontrado.' });

const toPublicBook = (doc) => ({
    id: String(doc._id),
    title: doc.title,
    author: doc.author,
    category: doc.category || '',
    status: doc.status || '',
    amazon_link: doc.amazon_link || '',
    image: images.resolveImageUrl(doc)
});

const listBooks = async () => {
    const books = await bookRepository.findAll();
    return books.map(toPublicBook);
};

module.exports = {
    images,
    listBooks,
    getBookImage: images.getImage
};
