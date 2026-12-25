const raw = require('../../shared/catalog.json');

const products = raw.products.filter((product) => !product.images.some((src) => src.includes('/demo-')));
const productMap = new Map(products.map((product) => [product.id, product]));

module.exports = { products, productMap };
