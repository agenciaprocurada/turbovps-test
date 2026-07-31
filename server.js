const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const page = path.join(__dirname, 'index.html');

http.createServer((req, res) => {
  fs.readFile(page, (err, html) => {
    if (err) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('Erro ao carregar a página');
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
  });
}).listen(PORT, '0.0.0.0', () => {
  console.log(`TURBO HOST for IA rodando na porta ${PORT}`);
});
