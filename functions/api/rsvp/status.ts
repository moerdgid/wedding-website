import { json, status, type Env } from './_shared';
export const onRequestGet: PagesFunction<Env> = ({ env }) => json({ status: status(env) });
