export abstract class BaseController {
  abstract readonly name: string;

  abstract init(): void;
}
