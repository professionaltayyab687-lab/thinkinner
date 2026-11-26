import type { RequestHandler } from 'express';
import { sendCreated, sendData } from '../../shared/http/responses.js';
import { getRequestContext } from '../auth/index.js';
import type {
  ConsentOverviewDto,
  ConsentRecordDto,
  ConsentVersionDto,
  RecordConsentBody,
} from './consent.schemas.js';
import { getOwnConsents, listLatestVersions, recordConsent } from './consent.service.js';

export const listVersionsHandler: RequestHandler = async (req, res) => {
  const versions: ConsentVersionDto[] = await listLatestVersions(getRequestContext(req));
  sendData(res, versions);
};

export const getOwnConsentsHandler: RequestHandler = async (req, res) => {
  const overview: ConsentOverviewDto = await getOwnConsents(getRequestContext(req));
  sendData(res, overview);
};

export const recordConsentHandler: RequestHandler<
  Record<string, string>,
  unknown,
  RecordConsentBody
> = async (req, res) => {
  const record: ConsentRecordDto = await recordConsent(getRequestContext(req), req.body);
  sendCreated(res, record);
};
