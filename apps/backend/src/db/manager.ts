import { ERRORS } from '../constant';
import { dataSource } from '../config/datasource';
import { Repository, EntityTarget } from 'typeorm';
import { HTTP400Error } from '../errors/http400.error';
import { HTTP500Error } from '../errors/http500.error';

class DbManager {
  private initialized = false;
  private initializingPromise?: Promise<void>;

  private async ensureInitialized() {
    if (!this.initialized) {
      if (!this.initializingPromise) {
        this.initializingPromise = dataSource
          .initialize()
          .then(() => {
            this.initialized = true;
          })
          .catch((err) => {
            this.initialized = false;
            this.initializingPromise = undefined;
            throw new HTTP400Error(ERRORS.DATABASE_CREATION_FAILED + ': ' + err.message);
          });
      }
      await this.initializingPromise;
    }
  }

  async getRepository<T>(entity: EntityTarget<T>): Promise<Repository<T>> {
    try {
      await this.ensureInitialized();
      return dataSource.getRepository(entity);
    } catch (error) {
      throw new HTTP500Error(ERRORS.ERR_SOMETHING_WENT_WRONG);
    }
  }
}

export default new DbManager();
