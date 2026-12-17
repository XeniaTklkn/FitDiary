const fs = require('node:fs/promises');
const path = require('node:path');

const EMPTY_DATABASE = {
  users: [],
  workouts: [],
  metrics: []
};

class JsonDatabase {
  constructor(filePath) {
    this.filePath = filePath;
    this.writeQueue = Promise.resolve();
  }

  async read() {
    try {
      const content = await fs.readFile(this.filePath, 'utf8');
      const data = JSON.parse(content);
      return {
        users: Array.isArray(data.users) ? data.users.map(user => ({ role: 'user', ...user })) : [],
        workouts: Array.isArray(data.workouts) ? data.workouts : [],
        metrics: Array.isArray(data.metrics) ? data.metrics : []
      };
    } catch (error) {
      if (error.code !== 'ENOENT') {
        throw error;
      }

      await fs.mkdir(path.dirname(this.filePath), { recursive: true });
      await this.write(EMPTY_DATABASE);
      return { ...EMPTY_DATABASE };
    }
  }

  async write(data) {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });
    const temporaryPath = `${this.filePath}.tmp`;
    await fs.writeFile(temporaryPath, JSON.stringify(data, null, 2), 'utf8');
    await fs.rename(temporaryPath, this.filePath);
  }

  update(change) {
    const operation = this.writeQueue.then(async () => {
      const data = await this.read();
      const result = await change(data);
      await this.write(data);
      return result;
    });

    this.writeQueue = operation.catch(() => undefined);
    return operation;
  }
}

module.exports = { JsonDatabase };
