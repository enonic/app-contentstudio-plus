const projectLib = require('/lib/xp/project');

exports.isAvailable = (project) => projectLib.list().some((item) => item.id === project);
