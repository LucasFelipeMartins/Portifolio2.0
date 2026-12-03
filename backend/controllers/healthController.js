const { getDatabaseState } = require('../config/database');

const getHealth = (req, res) => {
    res.json({
        status: 'ok',
        message: 'API do Portfólio está rodando! 🚀',
        database: getDatabaseState()
    });
};

module.exports = {
    getHealth
};
