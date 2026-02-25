const cors = require('cors');
import winston from 'winston';
const express = require('express');
const expressWinston = require('express-winston');

interface Props {
  logger: winston.Logger;
}

const configureExpress = ({ logger }: Props) => {
  const app = express();

  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));
  app.use(cors());

  app.use(expressWinston.logger({ winstonInstance: logger }));

  app.use(expressWinston.errorLogger({ winstonInstance: logger }));

  return app;
};

export default configureExpress;
