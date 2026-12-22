// Lets a shell pick the story the simulator shows, through Metro, so it also
// works on a cloud simulator that reaches Metro only through a tunnel.
//   POST /__workbench/select   body: a story ID. The app polls GET and opens it.
//   POST /__workbench/stories  the app posts every story ({ id, title, name }) once it starts.
//   GET  /__workbench/stories  the list, for `npm run story -- --list`.
let selection = { id: 0, storyId: null };
let stories = [];

function readBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => resolve(body));
  });
}

function send(res, value) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(value));
}

module.exports = (next) => async (req, res, ...rest) => {
  // A throw here is an unhandled rejection, which would kill Metro.
  try {
    const url = req.url ?? '';
    if (url.startsWith('/__workbench/select')) {
      if (req.method === 'POST') selection = { id: selection.id + 1, storyId: (await readBody(req)).trim() };
      return send(res, selection);
    }
    if (url.startsWith('/__workbench/stories')) {
      if (req.method === 'POST') {
        const body = (await readBody(req)) || '[]';
        try {
          stories = JSON.parse(body);
        } catch {
          res.statusCode = 400;
          return send(res, { error: 'The body is not JSON.' });
        }
      }
      return send(res, stories);
    }
    return await next(req, res, ...rest);
  } catch (error) {
    console.error(error);
    if (!res.headersSent) res.statusCode = 500;
    res.end();
  }
};
