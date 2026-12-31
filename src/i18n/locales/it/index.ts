import comune from './comune';
import catalogo from './catalogo';
import filtri from './filtri';
import dashboard from './dashboard';
import quiz from './quiz';
import calcolatore from './calcolatore';
import confronta from './confronta';
import collezione from './collezione';
import importazione from './import';
import routine from './routine';
import grafici from './grafici';

const it = {
  ...comune,
  ...catalogo,
  ...filtri,
  ...dashboard,
  ...quiz,
  ...calcolatore,
  ...confronta,
  ...collezione,
  ...importazione,
  ...routine,
  ...grafici,
};

export type Chiavi = keyof typeof it;

export default it;
