import type { Response } from 'express';

export type ListMeta = { nextCursor: string | null; limit: number };

export function sendData<T>(res: Response, data: T): void {
  res.status(200).json({ data });
}

export function sendList<T>(res: Response, data: T[], meta: ListMeta): void {
  res.status(200).json({ data, meta });
}

export function sendCreated<T>(res: Response, data: T): void {
  res.status(201).json({ data });
}

export function sendNoContent(res: Response): void {
  res.status(204).end();
}
