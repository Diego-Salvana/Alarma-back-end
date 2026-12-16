/* eslint-disable @typescript-eslint/consistent-type-assertions */
import { NextFunction, Response } from 'express';
import { JsonWebTokenError } from 'jsonwebtoken';

import { NotFoundError } from '../../../src/errors';
import { errorHandler } from '../../../src/middlewares/error-handler';
import { RequestExt } from '../../../src/interfaces';

describe('Error Handler', () => {
  let response: Response;

  beforeEach(() => {
    response = {
      status: jest.fn().mockReturnThis(),
      send: jest.fn()
    } as unknown as Response;
  });

  it('debería manejar error personalizado (NotFoundError)', () => {
    const error = new NotFoundError('Mensaje de error');

    errorHandler(error, {} as RequestExt, response, {} as NextFunction);

    expect(response.status).toHaveBeenCalledWith(404);
    expect(response.send).toHaveBeenCalledWith({
      name: 'NotFound',
      message: 'Mensaje de error',
      statusCode: 404
    });
  });

  it('debería manejar error de token inválido', () => {
    const error = new JsonWebTokenError('Token inválido');

    errorHandler(error, {} as RequestExt, response, {} as NextFunction);

    expect(response.status).toHaveBeenCalledWith(401);
    expect(response.send).toHaveBeenCalledWith({
      name: 'Unauthorized',
      message: 'Token inválido',
      statusCode: 401
    });
  });

  it('debería manejar error interno del servidor', () => {
    const error = new Error();

    errorHandler(error, {} as RequestExt, response, {} as NextFunction);

    expect(response.status).toHaveBeenCalledWith(500);
    expect(response.send).toHaveBeenCalledWith({
      name: 'InternalServerError',
      message: 'Internal server error',
      statusCode: 500
    });
  });
});
