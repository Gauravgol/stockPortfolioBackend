require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const router = require('./src/routes/index');


const port = process.env.PORT || 5500;
const app = express();

// -------------------- Middlewares -------------------- //
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use('/', router)
// ------------------------------------------------------ //


app.listen(port, () => {
    console.log(`<<<<<<<<< App started at port: ${port} >>>>>>>>>>>`);
});
