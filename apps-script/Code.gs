/**
 * Tacacá Awards — recebe as cédulas do site.
 *
 * - Aba "Votos": uma linha por cédula, uma coluna por categoria. Sem data/hora
 *   e em ordem embaralhada, para não dar para ligar uma linha a quem votou.
 * - Aba "Enviados": só os nomes de quem já votou, em ordem alfabética.
 *   Cada pessoa vota uma vez.
 *
 * Passo a passo de instalação: SHEETS.md
 */

// Fechamento da votação: 16/12/2026 às 20h em Brasília (UTC−3) = 23h UTC.
var DEADLINE = new Date(Date.UTC(2026, 11, 16, 23, 0, 0));

var CATEGORIES = [
  'O mais romântico do ano',
  'Calouro do ano',
  'O mais fura-rolê',
  'O mais reclamão',
  'O que mais arrumou problema',
  'O que mais deu trabalho',
  'O mais provável de entrar em uma briga',
  'O que mais falou bobagem',
  'O que mais teve chance de ter se tornado pai/mãe',
  'O que quase foi de Vasco',
  'O mais provável de ser preso',
  'O mais responsável',
  'O mais cachaceiro',
  'Quem mais se atrasa pro rolê',
  'O mais provável de rir em um momento sério'
];

var PEOPLE = ['Ana', 'Bigor', 'Gabriel', 'Gustavo', 'Henrique', 'João', 'Júlia',
  'Luiza', 'Murilo', 'Odair', 'Sara', 'Thays', 'Thiago', 'Wesley'];

var SHEET_VOTES = 'Votos';
var SHEET_SENT = 'Enviados';

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  if (new Date() >= DEADLINE) return json_({ ok: false, error: 'closed' });

  var payload;
  try {
    payload = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'bad_json' });
  }

  var voter = payload && payload.voter;
  if (PEOPLE.indexOf(voter) === -1) return json_({ ok: false, error: 'invalid_voter' });

  var votes = payload && payload.votes;
  if (!votes || votes.length !== CATEGORIES.length) {
    return json_({ ok: false, error: 'incomplete' });
  }

  var byCategory = {};
  for (var i = 0; i < votes.length; i++) {
    var v = votes[i];
    if (CATEGORIES.indexOf(v.category) === -1 || PEOPLE.indexOf(v.person) === -1) {
      return json_({ ok: false, error: 'invalid' });
    }
    byCategory[v.category] = v.person;
  }

  var row = [];
  for (var c = 0; c < CATEGORIES.length; c++) {
    if (!byCategory[CATEGORIES[c]]) return json_({ ok: false, error: 'incomplete' });
    row.push(byCategory[CATEGORIES[c]]);
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (sentNames_().indexOf(voter) !== -1) return json_({ ok: false, error: 'already' });
    appendShuffled_(votesSheet_(), row);
    markSent_(voter);
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

/**
 * O site pergunta aqui quem já votou (para mostrar essas pessoas em cinza).
 * Abrir a URL no navegador também serve para ver se o script está no ar.
 */
function doGet() {
  return json_({
    ok: true,
    service: 'tacaca-awards',
    closed: new Date() >= DEADLINE,
    sent: sentNames_()
  });
}

/**
 * Acrescenta a linha e troca de lugar com uma linha sorteada (embaralhamento
 * "inside-out" de Fisher–Yates): a ordem final é aleatória, então a posição
 * não revela a ordem de chegada. Não insere linhas, para não deslocar as
 * fórmulas da aba Resultados.
 */
function appendShuffled_(sheet, row) {
  sheet.appendRow(row);
  var last = sheet.getLastRow();
  var count = last - 1; // linhas de voto, sem o cabeçalho
  var target = 2 + Math.floor(Math.random() * count);
  if (target === last) return;
  var width = row.length;
  var other = sheet.getRange(target, 1, 1, width).getValues();
  sheet.getRange(target, 1, 1, width).setValues([row]);
  sheet.getRange(last, 1, 1, width).setValues(other);
}

function sentSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_SENT);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_SENT);
    sheet.appendRow(['Já enviaram']);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function sentNames_() {
  var sheet = sentSheet_();
  var last = sheet.getLastRow();
  if (last < 2) return [];
  return sheet.getRange(2, 1, last - 1, 1).getValues()
    .map(function (r) { return String(r[0]); })
    .filter(function (n) { return PEOPLE.indexOf(n) !== -1; });
}

/** Só o nome, sem horário, e a aba fica sempre em ordem alfabética. */
function markSent_(voter) {
  var sheet = sentSheet_();
  sheet.appendRow([voter]);
  var last = sheet.getLastRow();
  if (last > 2) sheet.getRange(2, 1, last - 1, 1).sort(1);
}

function votesSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_VOTES);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_VOTES);
    sheet.appendRow(CATEGORIES);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

/**
 * Rode pelo editor (menu Executar) para criar as abas "Votos", "Enviados" e
 * "Resultados". Pode rodar de novo: não apaga votos nem a lista de enviados.
 */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var votes = votesSheet_();
  // Versão antiga tinha "Data/hora" na coluna A: remove a coluna.
  if (votes.getRange(1, 1).getValue() === 'Data/hora') votes.deleteColumn(1);
  votes.getRange(1, 1, 1, CATEGORIES.length).setValues([CATEGORIES]);
  sentSheet_();

  var res = ss.getSheetByName('Resultados') || ss.insertSheet('Resultados');
  res.clear();
  res.getRange(1, 1).setValue('Indicado');
  res.getRange(1, 2, 1, CATEGORIES.length).setValues([CATEGORIES]);
  res.getRange(2, 1, PEOPLE.length, 1).setValues(PEOPLE.map(function (p) { return [p]; }));

  // Pelo Apps Script, os nomes de função precisam estar em inglês, e o
  // separador de argumentos ("," ou ";") depende do idioma da planilha.
  // Por isso as fórmulas abaixo usam nomes em inglês e NENHUM separador:
  // funcionam em qualquer idioma. Na planilha em português elas aparecem
  // traduzidas (SOMARPRODUTO, SOMA, MÁXIMO).
  // Aqui as categorias ficam em B..P; na aba Votos, em A..O (mesma ordem).
  var formulas = [];
  for (var r = 0; r < PEOPLE.length; r++) {
    var line = [];
    for (var c = 0; c < CATEGORIES.length; c++) {
      var col = columnLetter_(c + 1);
      // Conta quantas células da coluna são iguais ao nome (equivale a CONT.SE).
      line.push('=SUMPRODUCT((' + SHEET_VOTES + '!' + col + '$2:' + col + '=$A' + (r + 2) + ')*1)');
    }
    formulas.push(line);
  }
  res.getRange(2, 2, PEOPLE.length, CATEGORIES.length).setFormulas(formulas);

  var totalRow = PEOPLE.length + 2;
  res.getRange(totalRow, 1).setValue('Total de votos');
  var totals = [];
  for (var t = 0; t < CATEGORIES.length; t++) {
    var tc = columnLetter_(t + 2);
    totals.push('=SUM(' + tc + '2:' + tc + (totalRow - 1) + ')');
  }
  res.getRange(totalRow, 2, 1, CATEGORIES.length).setFormulas([totals]);

  res.setFrozenRows(1);
  res.setFrozenColumns(1);
  res.getRange(1, 1, 1, CATEGORIES.length + 1).setFontWeight('bold').setWrap(true);
  res.getRange(totalRow, 1, 1, CATEGORIES.length + 1).setFontWeight('bold');

  // Destaca o mais votado de cada categoria.
  var rule = SpreadsheetApp.newConditionalFormatRule()
    // (A)*(B) no lugar de E(A;B): verdadeiro quando as duas condições valem.
    .whenFormulaSatisfied('=(B2>0)*(B2=MAX(B$2:B$' + (totalRow - 1) + '))')
    .setBackground('#F1DFA6')
    .setRanges([res.getRange(2, 2, PEOPLE.length, CATEGORIES.length)])
    .build();
  res.setConditionalFormatRules([rule]);
}

function columnLetter_(n) {
  var s = '';
  while (n > 0) {
    var m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}
