const createError = require('http-errors');
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const cors = require('cors');

const indexRouter = require('./routes/index');
const usersRouter = require('./routes/users');
const bookingsRouter = require('./routes/bookings');
const employeesRouter = require('./routes/employees');
const roomsRouter = require('./routes/rooms');
const dashboardRouter = require('./routes/dashboard');
const reviewsRouter = require('./routes/reviews');
const authRouter = require('./routes/auth');
const paymentRoutes = require('./routes/payment');

const app = express();

app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/auth', authRouter);
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/bookings', bookingsRouter);
app.use('/employees', employeesRouter);
app.use('/rooms', roomsRouter);
app.use('/dashboard', dashboardRouter);
app.use('/reviews', reviewsRouter);
app.use('/payment', paymentRoutes);
app.use(function(req, res, next) { next(createError(404)); });

app.use(function(err, req, res, next) {
  res.status(err.status || 500);
  res.json({ message: err.message, ...(process.env.NODE_ENV === 'development' && { stack: err.stack }) });
});

module.exports = app;
