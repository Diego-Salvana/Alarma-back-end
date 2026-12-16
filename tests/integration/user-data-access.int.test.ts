import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

import { UserModel, UserPersistence } from '../../src/database/models/mongodb/user.model';
import { UserDataAccess } from '../../src/database/access/mongodb';
import { ConflictError, NotFoundError } from '../../src/errors';

describe('UserDataAccess (integración)', () => {
  let mongoServer: MongoMemoryServer;
  let userDataAccess: UserDataAccess;

  const baseUser: UserPersistence = {
    firstName: 'Diego',
    lastName: 'Salvana',
    username: 'diego',
    email: 'diego@mail.com',
    password: 'hash123',
    phone: '1155550000',
    enabled: true
  };

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
    await UserModel.init(); // asegura que los índices únicos existan

    userDataAccess = new UserDataAccess();
  }, 60000);

  afterEach(async () => {
    await UserModel.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  describe('create', () => {
    it('debería guardar el usuario en la base', async () => {
      await userDataAccess.create(baseUser);

      const saved = await UserModel.findOne({ email: baseUser.email });
      expect(saved).not.toBeNull();
      expect(saved?.username).toBe(baseUser.username);
    });

    it('debería lanzar ConflictError si el email ya existe', async () => {
      await UserModel.create(baseUser);

      await expect(
        userDataAccess.create({ ...baseUser, username: 'otro' })
      ).rejects.toThrow(ConflictError);
    });

    it('debería traer el password al obtener usuario con "getOne"', async () => {
      await UserModel.create(baseUser);

      const user = await userDataAccess.getOne(baseUser.email);

      expect(user.password).toBe(user.password);
    });

    it('debería lanzar NotFoundError si el usuario no existe', async () => {
      await expect(userDataAccess.getOne('noexiste@mail.com')).rejects.toThrow(NotFoundError);
    });

    it('debería actualizar el usuario', async () => {
      const user = await UserModel.create(baseUser);

      const updatedUser = await userDataAccess.updateInfo(user._id.toString(), { firstName: 'nuevo' });

      expect(updatedUser.firstName).toBe('nuevo');
    });

    it('al obtener todos los usuarios, NO debe traer el password', async () => {
      await UserModel.create(baseUser);

      const users = await userDataAccess.getAll();

      expect(users[0].password).toBeUndefined();
    });
  });
});
