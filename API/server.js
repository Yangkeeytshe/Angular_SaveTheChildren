const express = require('express');
const cors = require('cors');
const path = require('path');
const app = express();
const clientRoutes = require('./routes/clientRoutes');
const adminRoutes = require('./routes/adminRoutes');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../nishal12658A2-clientside')));
app.use('/api', clientRoutes);
app.use('/api/admin', adminRoutes);

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});