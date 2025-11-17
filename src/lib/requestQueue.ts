type Job = () => Promise<void>;

export class RequestQueue {
  private readonly queue: Job[] = [];
  private processing = false;

  enqueue<T>(task: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const job: Job = async () => {
        try {
          const result = await task();
          resolve(result);
        } catch (error) {
          reject(error);
        }
      };

      this.queue.push(job);
      void this.process();
    });
  }

  depth(): number {
    return this.queue.length + (this.processing ? 1 : 0);
  }

  private async process(): Promise<void> {
    if (this.processing) {
      return;
    }

    this.processing = true;
    while (this.queue.length > 0) {
      const job = this.queue.shift();
      if (!job) {
        continue;
      }

      await job();
    }
    this.processing = false;
  }
}

