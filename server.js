const { App } = require('./App');
const port = process.env.PORT || 3000;
new App().app.listen(port, () => console.log('Hayah AI running on http://localhost:' + port));
