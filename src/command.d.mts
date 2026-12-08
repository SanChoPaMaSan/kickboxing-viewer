export type Result = {ids:string[]; mode:'llm'|'fallback'};
export function validIds(ids:unknown):ids is string[];
export function resolveCommand(input:string):Promise<Result>;
