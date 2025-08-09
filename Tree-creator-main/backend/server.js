require('dotenv').config();
const express = require('express');
const cors = require('cors');
const geminiController = require('./controllers/geminiController');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.post('/generate-text', geminiController.generateText);
app.post('/api/process-text', geminiController.processText);

app.listen(port, () => {
  console.log(`Server listening at http://localhost:${port}`);
});