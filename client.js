window.__ModuleLoader__.load({
  id: 'dsh-remote-workspaces',
  factory(require) {
    const module = { exports: {} };
    (function (module, exports, require) {
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.js
var index_exports = {};
__export(index_exports, {
  createPlugin: () => createPlugin
});
module.exports = __toCommonJS(index_exports);

// src/client/jsx.js
var import_react = __toESM(require("react"), 1);
var h = import_react.default.createElement;
var Fragment = import_react.default.Fragment;

// locale/zh.json
var zh_default = {
  meta: {
    title: "\u8FDC\u7A0B\u5DE5\u4F5C\u533A",
    description: "\u5728\u65B0\u5EFA\u5DE5\u4F5C\u533A\u65F6\u9009\u62E9\u672C\u673A\u76EE\u5F55\u6216\u8FDC\u7A0B Linux \u76EE\u5F55\uFF1B\u8FDC\u7A0B\u5DE5\u4F5C\u533A\u53EF\u81EA\u52A8\u521B\u5EFA\u5E26\u57FA\u7840\u955C\u50CF\u548C\u76EE\u5F55\u6302\u8F7D\u7684 Docker \u5F00\u53D1\u73AF\u5883\uFF0C\u6240\u6709\u5185\u7F6E\u547D\u4EE4\u3001\u6587\u4EF6\u8BFB\u5199\u3001grep/glob\u3001\u540E\u53F0\u4EFB\u52A1\u4E0E\u7EC8\u7AEF\u90FD\u5728\u8FDC\u7AEF\u6216 docker exec \u4E2D\u6267\u884C\u3002",
    detail: "docs/DETAIL.md"
  },
  ui: {
    "common.cancel": "\u53D6\u6D88",
    "common.close": "\u5173\u95ED",
    "common.save": "\u4FDD\u5B58",
    "common.delete": "\u5220\u9664",
    "common.edit": "\u7F16\u8F91",
    "common.test": "\u6D4B\u8BD5",
    "common.testing": "\u6D4B\u8BD5\u4E2D\u2026",
    "common.add": "\u65B0\u589E",
    "common.create": "\u521B\u5EFA",
    "common.loading": "\u6B63\u5728\u52A0\u8F7D\u2026",
    "common.remove": "\u79FB\u9664",
    "common.optional": "\u53EF\u9009",
    "common.unknown": "\u672A\u77E5",
    "common.retry": "\u91CD\u8BD5",
    "dialog.title": "\u6DFB\u52A0\u5DE5\u4F5C\u533A",
    "dialog.description": "\u9009\u62E9\u672C\u673A\u76EE\u5F55\uFF0C\u6216\u4ECE\u5168\u5C40 SSH \u8FDE\u63A5\u4E2D\u9009\u62E9\u4E00\u53F0\u8FDC\u7AEF\u670D\u52A1\u5668\u4E0A\u7684\u76EE\u5F55\u3002\u8FDC\u7A0B\u5DE5\u4F5C\u533A\u7684\u4E00\u5207\u547D\u4EE4\u4E0E\u6587\u4EF6\u64CD\u4F5C\u90FD\u5728\u8FDC\u7AEF\u6267\u884C\u3002",
    "dialog.tab.local": "\u672C\u673A\u76EE\u5F55",
    "dialog.tab.remote": "\u8FDC\u7A0B SSH",
    "dialog.local.note": "\u672C\u673A\u5DE5\u4F5C\u533A\u4FDD\u6301\u539F\u6709\u884C\u4E3A\uFF0C\u4E0D\u4F1A\u7ECF\u8FC7 SSH\u3002",
    "dialog.path": "\u76EE\u5F55\u8DEF\u5F84",
    "dialog.go": "\u8F6C\u5230",
    "dialog.newFolder": "\u65B0\u5EFA\u6587\u4EF6\u5939",
    "dialog.folderName": "\u6587\u4EF6\u5939\u540D\u79F0",
    "dialog.choose": "\u9009\u62E9\u6B64\u6587\u4EF6\u5939",
    "dialog.create": "\u521B\u5EFA\u8FDC\u7A0B\u5DE5\u4F5C\u533A",
    "dialog.createDocker": "\u521B\u5EFA\u8FDC\u7A0B\u5DE5\u4F5C\u533A + Docker",
    "dialog.emptyDirectory": "\u7A7A\u76EE\u5F55",
    "dialog.remote.connection": "SSH \u8FDE\u63A5",
    "dialog.remote.manageHint": "\u8FDE\u63A5\u662F\u5168\u5C40\u914D\u7F6E\uFF0C\u5728 \u8BBE\u7F6E \u2192 \u8FDC\u7A0B\u5DE5\u4F5C\u533A \u4E2D\u7BA1\u7406\uFF1B\u8FD9\u91CC\u53EA\u9700\u9009\u62E9\u3002",
    "dialog.remote.emptyConnections": "\u8FD8\u6CA1\u6709 SSH \u8FDE\u63A5\u3002\u8BF7\u5148\u5230 \u8BBE\u7F6E \u2192 \u8FDC\u7A0B\u5DE5\u4F5C\u533A \u6DFB\u52A0\u3002",
    "dialog.remote.note": "\u547D\u4EE4\u3001\u6587\u4EF6\u8BFB\u5199\u3001grep/glob\u3001\u540E\u53F0\u4EFB\u52A1\u548C\u7EC8\u7AEF\u90FD\u5728\u8FDC\u7AEF\u6267\u884C\uFF1B\u8FDC\u7AEF\u76EE\u5F55\u672C\u8EAB\u5C31\u662F Workspace \u8DEF\u5F84\u3002",
    "dialog.docker.enable": "\u521B\u5EFA Docker \u5F00\u53D1\u73AF\u5883",
    "dialog.docker.sectionTitle": "Docker \u5F00\u53D1\u73AF\u5883",
    "dialog.docker.image": "\u57FA\u7840\u955C\u50CF",
    "dialog.docker.customImage": "\u81EA\u5B9A\u4E49\u955C\u50CF\u540D",
    "dialog.docker.containerName": "\u5BB9\u5668\u540D\uFF08\u7559\u7A7A\u81EA\u52A8\u4F7F\u7528 dsh-<hash>\uFF09",
    "dialog.docker.installTools": "\u5B89\u88C5\u5F00\u53D1\u5DE5\u5177\uFF08git / ripgrep / ruff / python-lsp-server\uFF09",
    "dialog.docker.note": "\u8FDC\u7A0B\u76EE\u5F55\u4F1A\u4EE5\u76F8\u540C\u7EDD\u5BF9\u8DEF\u5F84\u6302\u8F7D\u8FDB\u5BB9\u5668\uFF1B\u547D\u4EE4\u901A\u8FC7 docker exec \u6267\u884C\uFF0C\u7EC8\u7AEF\u4F7F\u7528 docker exec -it\u3002",
    "dialog.docker.pythonNote": "Python 3.14 \u5B98\u65B9 bookworm \u955C\u50CF\u81EA\u5E26 git \u4E0E\u7F16\u8BD1\u5DE5\u5177\uFF1B\u5B89\u88C5\u5DE5\u5177\u4F1A\u989D\u5916\u5B89\u88C5 ruff \u548C python-lsp-server\u3002",
    "dialog.creating": "\u6B63\u5728\u521B\u5EFA\u8FDC\u7A0B\u5DE5\u4F5C\u533A",
    "dialog.creatingDocker": "\u62C9\u53D6\u955C\u50CF / \u521B\u5EFA\u5BB9\u5668 / \u5B89\u88C5\u5DE5\u5177\u53EF\u80FD\u9700\u8981 1\u20133 \u5206\u949F",
    "dialog.elapsed": "\u5DF2\u7528 {seconds}s",
    "dialog.remotePathError": "\u8FDC\u7A0B\u76EE\u5F55\u5FC5\u987B\u662F\u7EDD\u5BF9\u8DEF\u5F84\uFF0C\u4F8B\u5982 /home/user/project",
    "settings.title": "\u8FDC\u7A0B\u5DE5\u4F5C\u533A",
    "settings.description": "SSH \u8FDE\u63A5\u662F\u5168\u5C40\u914D\u7F6E\u3002\u914D\u7F6E\u4E00\u6B21\u540E\uFF0C\u65B0\u5EFA\u5DE5\u4F5C\u533A\u65F6\u53EA\u9700\u8981\u9009\u62E9\u8FDE\u63A5\u548C\u8FDC\u7AEF\u76EE\u5F55\u3002",
    "settings.connections.title": "SSH \u8FDE\u63A5",
    "settings.connections.description": "\u8BA4\u8BC1\u4FE1\u606F\u4FDD\u5B58\u5728\u672C\u673A profile \u7684\u63D2\u4EF6\u72B6\u6001\u4E2D\uFF1B\u5BC6\u94A5\u8DEF\u5F84\u6309\u8FD0\u884C DSH \u7684\u672C\u673A\u73AF\u5883\u586B\u5199\u3002",
    "settings.connections.add": "\u65B0\u589E\u8FDE\u63A5",
    "settings.connections.empty": "\u8FD8\u6CA1\u6709 SSH \u8FDE\u63A5\u3002\u65B0\u589E\u540E\uFF0C\u65B0\u5EFA\u5DE5\u4F5C\u533A\u65F6\u53EA\u9700\u8981\u5728\u4E0B\u62C9\u6846\u91CC\u9009\u62E9\u3002",
    "settings.connections.name": "\u8FDE\u63A5\u540D\u79F0",
    "settings.connections.host": "\u4E3B\u673A",
    "settings.connections.port": "\u7AEF\u53E3",
    "settings.connections.user": "\u7528\u6237\u540D",
    "settings.connections.auth": "\u8BA4\u8BC1\u65B9\u5F0F",
    "settings.connections.authKey": "\u79C1\u94A5",
    "settings.connections.authPassword": "\u5BC6\u7801",
    "settings.connections.authAgent": "ssh-agent / \u9ED8\u8BA4\u5BC6\u94A5",
    "settings.connections.keyPath": "\u672C\u673A\u79C1\u94A5\u8DEF\u5F84",
    "settings.connections.keyPathHint": "\u8FD0\u884C DSH \u7684\u5BB9\u5668/\u672C\u673A\u5185\u53EF\u8BFB\u7684\u79C1\u94A5\u8DEF\u5F84\uFF0C\u4F8B\u5982 /home/node/.ssh/id_ed25519",
    "settings.connections.secret": "\u79C1\u94A5\u53E3\u4EE4 / \u5BC6\u7801\uFF08\u53EF\u9009\uFF09",
    "settings.connections.secretHint": "\u586B\u5199\u540E\u4F1A\u4FDD\u5B58\u5728\u672C\u673A profile \u7684 0600 \u72B6\u6001\u6587\u4EF6\u4E2D\uFF1B\u7559\u7A7A\u5219\u4E0D\u4FDD\u5B58\u3002",
    "settings.connections.saveTest": "\u4FDD\u5B58\u5E76\u6D4B\u8BD5",
    "settings.connections.saved": "\u5DF2\u4FDD\u5B58",
    "settings.connections.testing": "\u6B63\u5728\u6D4B\u8BD5\u8FDE\u63A5\u2026",
    "settings.connections.ready": "\u8FDE\u63A5\u6B63\u5E38 \xB7 {latency} ms",
    "settings.connections.readyDocker": "\u8FDE\u63A5\u6B63\u5E38 \xB7 Docker {docker}",
    "settings.connections.failed": "\u8FDE\u63A5\u5931\u8D25",
    "settings.connections.fingerprint": "\u4E3B\u673A\u6307\u7EB9",
    "settings.connections.deleteConfirm": "\u5220\u9664\u8FDE\u63A5\u300C{name}\u300D\uFF1F\u5DF2\u767B\u8BB0\u7684\u8FDC\u7A0B\u5DE5\u4F5C\u533A\u4F1A\u4FDD\u7559\uFF0C\u4F46\u65E0\u6CD5\u518D\u6267\u884C\u3002",
    "settings.connections.formAdd": "\u65B0\u589E SSH \u8FDE\u63A5",
    "settings.connections.formEdit": "\u7F16\u8F91 SSH \u8FDE\u63A5",
    "settings.workspaces.title": "\u5DF2\u767B\u8BB0\u7684\u8FDC\u7A0B\u5DE5\u4F5C\u533A",
    "settings.workspaces.description": "\u8FD9\u91CC\u53EF\u4EE5\u770B\u5230\u6BCF\u4E2A\u5DE5\u4F5C\u533A\u7684\u73AF\u5883 hash\u3001\u5BB9\u5668\u540D\u548C\u5B8C\u6574\u5BB9\u5668 ID\u3002\u79FB\u9664\u767B\u8BB0\u4E0D\u4F1A\u5220\u9664\u8FDC\u7AEF\u76EE\u5F55\u3002",
    "settings.workspaces.empty": "\u8FD8\u6CA1\u6709\u8FDC\u7A0B\u5DE5\u4F5C\u533A\u3002\u5230\u4EFB\u610F\u300C\u6DFB\u52A0\u5DE5\u4F5C\u533A\u300D\u5165\u53E3\u5207\u5230\u300C\u8FDC\u7A0B SSH\u300D\u521B\u5EFA\u3002",
    "settings.workspaces.container": "\u5BB9\u5668",
    "settings.workspaces.containerId": "\u5BB9\u5668 ID",
    "settings.workspaces.image": "\u955C\u50CF",
    "settings.workspaces.hostMode": "\u6267\u884C\u4F4D\u7F6E\uFF1ASSH \u5BBF\u4E3B\u673A\uFF08\u672A\u521B\u5EFA Docker \u73AF\u5883\uFF09",
    "settings.workspaces.remove": "\u79FB\u9664\u767B\u8BB0",
    "settings.workspaces.removeContainer": "\u79FB\u9664\u5E76\u5220\u9664\u5BB9\u5668",
    "settings.workspaces.removeConfirm": "\u79FB\u9664\u300C{title}\u300D\uFF1F{extra}",
    "settings.workspaces.removeExtra": "\u5BB9\u5668\u4F1A\u88AB\u4E00\u5E76\u5220\u9664\uFF0C\u8FDC\u7AEF\u76EE\u5F55\u4E0D\u4F1A\u5220\u9664\u3002",
    "settings.workspaces.removeExtraHost": "\u53EA\u79FB\u9664 DSH \u7684 Workspace \u767B\u8BB0\u3002",
    "badge.remote": "\u8FDC\u7A0B",
    "badge.tooltip.workspace": "\u8FDC\u7A0B\u5DE5\u4F5C\u533A\uFF1A{path}",
    "badge.tooltip.ssh": "SSH\uFF1A{user}@{host}:{port}",
    "badge.tooltip.container": "\u5BB9\u5668\uFF1A{name}",
    "badge.tooltip.containerId": "\u5BB9\u5668 ID\uFF1A{id}",
    "badge.tooltip.image": "\u955C\u50CF\uFF1A{image}\uFF08{imageId}\uFF09",
    "badge.tooltip.hostMode": "\u6267\u884C\u4F4D\u7F6E\uFF1ASSH \u5BBF\u4E3B\u673A",
    "badge.rowLabel": "\u8FDC\u7A0B\u5DE5\u4F5C\u533A",
    "environment.remote": "\u8FDC\u7A0B\u5DE5\u4F5C\u533A",
    "error.loadFailed": "\u52A0\u8F7D\u5931\u8D25\uFF1A{message}",
    "error.imageRequired": "\u8BF7\u9009\u62E9\u57FA\u7840\u955C\u50CF\u6216\u586B\u5199\u81EA\u5B9A\u4E49\u955C\u50CF\u540D",
    "error.noConnection": "\u8BF7\u5148\u9009\u62E9\u4E00\u4E2A SSH \u8FDE\u63A5",
    "error.remotePath": "\u8FDC\u7A0B\u76EE\u5F55\u5FC5\u987B\u662F\u7EDD\u5BF9\u8DEF\u5F84\uFF0C\u4F8B\u5982 /home/user/project",
    "hover.remote": "\u8FDC\u7A0B",
    "hover.local": "\u672C\u5730",
    "hover.remoteDocker": "\u8FDC\u7A0B \xB7 Docker",
    "hover.remoteSsh": "\u8FDC\u7A0B \xB7 SSH",
    "settings.git.title": "Git \u51ED\u636E",
    "settings.git.description": "\u914D\u7F6E\u4E00\u6B21 Git \u63D0\u4F9B\u5546\u7528\u6237\u540D\u548C Token\uFF0C\u6240\u6709\u672C\u5730\u3001SSH\u3001Docker \u5DE5\u4F5C\u533A\u7684 git push/pull/fetch \u90FD\u4F1A\u590D\u7528\uFF1BToken \u53EA\u4FDD\u5B58\u5728 DSH \u672C\u673A state.json\uFF080600\uFF09\uFF0C\u4E0D\u4F1A\u4E0B\u53D1\u7ED9\u6D4F\u89C8\u5668\u3002",
    "settings.git.add": "\u6DFB\u52A0\u51ED\u636E",
    "settings.git.empty": "\u8FD8\u6CA1\u6709 Git \u51ED\u636E\u3002",
    "settings.git.formAdd": "\u6DFB\u52A0 Git \u63D0\u4F9B\u5546",
    "settings.git.formEdit": "\u7F16\u8F91 Git \u63D0\u4F9B\u5546",
    "settings.git.name": "\u540D\u79F0",
    "settings.git.namePlaceholder": "\u4F8B\u5982 GitHub \u5DE5\u4F5C\u8D26\u53F7",
    "settings.git.kind": "\u63D0\u4F9B\u5546",
    "settings.git.kinds.github": "GitHub",
    "settings.git.kinds.gitlab": "GitLab",
    "settings.git.kinds.gitee": "Gitee",
    "settings.git.kinds.custom": "\u81EA\u5B9A\u4E49",
    "settings.git.host": "\u4E3B\u673A",
    "settings.git.hostPlaceholder": "github.com",
    "settings.git.username": "\u7528\u6237\u540D",
    "settings.git.usernamePlaceholder": "Git \u63D0\u4F9B\u5546\u7528\u6237\u540D",
    "settings.git.token": "Token",
    "settings.git.tokenHint": "\u4FDD\u5B58\u5728\u672C\u673A 0600 state.json\uFF1B\u4E0D\u4F1A\u51FA\u73B0\u5728\u5DE5\u4F5C\u533A\u914D\u7F6E\u6216\u6D4F\u89C8\u5668\u8FD4\u56DE\u503C\u91CC\u3002",
    "settings.git.tokenSavedHint": "\u5DF2\u4FDD\u5B58 Token\uFF1B\u7559\u7A7A\u8868\u793A\u4FDD\u6301\u4E0D\u53D8\u3002",
    "settings.git.tokenPlaceholder": "\u7C98\u8D34 Personal Access Token",
    "settings.git.tokenSavedPlaceholder": "\u5DF2\u4FDD\u5B58\uFF0C\u7559\u7A7A\u4FDD\u6301\u4E0D\u53D8",
    "settings.git.save": "\u4FDD\u5B58\u51ED\u636E",
    "settings.git.saved": "\u51ED\u636E\u5DF2\u4FDD\u5B58",
    "settings.git.deleteConfirm": "\u5220\u9664 Git \u51ED\u636E \u201C{name}\u201D\uFF1F",
    "settings.git.tokenStored": "Token \u5DF2\u4FDD\u5B58",
    "settings.git.tokenMissing": "Token \u7F3A\u5931",
    "git.currentBranch": "\u5F53\u524D\u5206\u652F",
    "git.searchBranches": "\u641C\u7D22\u5206\u652F\u2026",
    "git.newBranch": "\u65B0\u5EFA\u5206\u652F",
    "git.branchName": "\u65B0\u5206\u652F\u540D",
    "git.create": "\u521B\u5EFA\u5E76\u5207\u6362",
    "git.noBranches": "\u6CA1\u6709\u5339\u914D\u7684\u5206\u652F",
    "git.graph": "\u63D0\u4EA4\u56FE",
    "git.editPanel": "\u7F16\u8F91\u9762\u677F",
    "edit.title": "\u7F16\u8F91",
    "edit.guide": "\u5728\u53F3\u4FA7\u6253\u5F00\u6587\u4EF6\u7F16\u8F91\u4E0E Git \u63D0\u4EA4\u56FE",
    "edit.open": "\u6253\u5F00\u53F3\u4FA7\u7F16\u8F91\u9762\u677F",
    "edit.files": "\u6587\u4EF6",
    "edit.graph": "\u63D0\u4EA4\u56FE",
    "edit.unsaved": "\u672A\u4FDD\u5B58",
    "edit.save": "\u4FDD\u5B58",
    "edit.pickFile": "\u4ECE\u5DE6\u4FA7\u9009\u62E9\u4E00\u4E2A\u6587\u4EF6",
    "edit.noWorkspace": "\u5F53\u524D\u4F1A\u8BDD\u6CA1\u6709\u5DE5\u4F5C\u76EE\u5F55",
    "edit.noGraph": "\u6682\u65E0\u63D0\u4EA4",
    "edit.branch": "\u5206\u652F",
    "settings.convert.title": "\u5DE5\u4F5C\u533A\u8F6C\u6362",
    "settings.convert.description": "\u5728\u672C\u5730\u548C\u8FDC\u7A0B\u4E4B\u95F4\u8F6C\u6362\u5DE5\u4F5C\u533A\u3002\u672C\u5730\u2192\u8FDC\u7A0B\u53EF\u9009\u62E9\u521B\u5EFA Docker\uFF1B\u8FDC\u7A0B\u2192\u672C\u5730\u53EA\u63D0\u53D6\u6587\u4EF6\uFF0C\u4E0D\u521B\u5EFA\u5BB9\u5668\u3002\u9ED8\u8BA4\u4FDD\u7559\u6E90\u548C\u76EE\u6807\u4E24\u4EFD\uFF0C\u52FE\u9009\u5220\u9664\u6E90\u5DE5\u4F5C\u533A\u65F6\u624D\u4F1A\u5220\u9664\u6E90\u6587\u4EF6\u3002",
    "settings.convert.source": "\u6E90\u5DE5\u4F5C\u533A",
    "settings.convert.chooseSource": "\u9009\u62E9\u8981\u8F6C\u6362\u7684\u5DE5\u4F5C\u533A",
    "settings.convert.direction": "\u8F6C\u6362\u65B9\u5411",
    "settings.convert.toLocal": "\u8FDC\u7A0B \u2192 \u672C\u5730\uFF08\u53EA\u63D0\u53D6\u6587\u4EF6\uFF09",
    "settings.convert.toRemote": "\u672C\u5730 \u2192 \u8FDC\u7A0B",
    "settings.convert.toLocalHint": "\u53EA\u628A\u8FDC\u7A0B\u6587\u4EF6\u590D\u5236\u5230\u672C\u5730\uFF1B\u4E0D\u521B\u5EFA Docker\uFF0C\u4E0D\u4FDD\u7559\u8FDC\u7A0B\u73AF\u5883\u914D\u7F6E\u3002",
    "settings.convert.toRemoteHint": "\u628A\u672C\u5730\u6587\u4EF6\u590D\u5236\u5230\u8FDC\u7A0B\uFF1B\u53EF\u9009\u521B\u5EFA Docker \u5F00\u53D1\u5BB9\u5668\u3002",
    "settings.convert.remotePath": "\u8FDC\u7A0B\u76EE\u6807\u8DEF\u5F84",
    "settings.convert.localPath": "\u672C\u5730\u76EE\u6807\u8DEF\u5F84",
    "settings.convert.titlePlaceholder": "\u9ED8\u8BA4\u6CBF\u7528\u6E90\u5DE5\u4F5C\u533A\u540D\u79F0",
    "settings.convert.connection": "SSH \u8FDE\u63A5",
    "settings.convert.chooseConnection": "\u9009\u62E9\u8FDE\u63A5",
    "settings.convert.image": "Docker \u955C\u50CF",
    "settings.convert.docker": "\u521B\u5EFA Docker \u5F00\u53D1\u5BB9\u5668",
    "settings.convert.filesOnlyTitle": "\u8FDC\u7A0B \u2192 \u672C\u5730\u53EA\u63D0\u53D6\u6587\u4EF6",
    "settings.convert.filesOnly": "\u8F6C\u6362\u53EA\u590D\u5236\u6587\u4EF6\u5230\u672C\u5730\u5E76\u767B\u8BB0\u672C\u5730\u5DE5\u4F5C\u533A\uFF1B\u4E0D\u4F1A\u521B\u5EFA Docker\uFF0C\u4E5F\u4E0D\u4F1A\u4FDD\u7559\u8FDC\u7A0B\u5BB9\u5668\u7684\u8FD0\u884C\u914D\u7F6E\u3002",
    "settings.convert.copySessions": "\u540C\u65F6\u590D\u5236 Chat Session",
    "settings.convert.copySessionsHint": "\u628A\u6E90\u5DE5\u4F5C\u533A\u4E2D\u666E\u901A Session \u7684\u5386\u53F2\u590D\u5236\u5230\u76EE\u6807\u5DE5\u4F5C\u533A\uFF0C\u5E76\u628A\u4F1A\u8BDD cwd \u6539\u5230\u76EE\u6807\u8DEF\u5F84\u3002",
    "settings.convert.deleteSource": "\u5220\u9664\u6E90\u5DE5\u4F5C\u533A\uFF08\u542B\u6E90\u6587\u4EF6\uFF09",
    "settings.convert.deleteSourceHint": "\u9ED8\u8BA4\u4E0D\u52FE\u9009\uFF0C\u4FDD\u7559\u4E24\u4EFD\u3002\u52FE\u9009\u540E\u590D\u5236\u6210\u529F\u624D\u4F1A\u5220\u9664\u6E90\u6587\u4EF6\u548C\u6E90\u5DE5\u4F5C\u533A\u767B\u8BB0\uFF0C\u64CD\u4F5C\u4E0D\u53EF\u64A4\u9500\u3002",
    "settings.convert.targetRequired": "\u8BF7\u586B\u5199\u76EE\u6807\u8DEF\u5F84",
    "settings.convert.connectionRequired": "\u8BF7\u9009\u62E9 SSH \u8FDE\u63A5",
    "settings.convert.deleteConfirm": "\u786E\u5B9A\u5220\u9664\u6E90\u5DE5\u4F5C\u533A\u201C{name}\u201D\u53CA\u5176\u6587\u4EF6\u5417\uFF1F\u590D\u5236\u6210\u529F\u540E\u4F1A\u4E0D\u53EF\u64A4\u9500\u5730\u5220\u9664\u6E90\u6587\u4EF6\u3002",
    "settings.convert.working": "\u8F6C\u6362\u4E2D\u2026",
    "settings.convert.done": "\u8F6C\u6362\u5B8C\u6210",
    "settings.convert.sessionsCopied": "\u5DF2\u590D\u5236 {count} \u4E2A Session",
    "settings.convert.sourceDeleted": "\u6E90\u5DF2\u5220\u9664",
    "settings.convert.runLocal": "\u5F00\u59CB\u63D0\u53D6\u5230\u672C\u5730",
    "settings.convert.runRemote": "\u5F00\u59CB\u8F6C\u6362\u5230\u8FDC\u7A0B"
  }
};

// locale/en.json
var en_default = {
  meta: {
    title: "Remote workspaces",
    description: "Choose a local directory or a directory on a remote Linux server when adding a workspace. Remote workspaces can create a Docker dev container from a language image with the project directory mounted, and every built-in command, file operation, grep/glob, background job, and terminal runs on the remote host or through docker exec.",
    detail: "docs/DETAIL.md"
  },
  ui: {
    "common.cancel": "Cancel",
    "common.close": "Close",
    "common.save": "Save",
    "common.delete": "Delete",
    "common.edit": "Edit",
    "common.test": "Test",
    "common.testing": "Testing\u2026",
    "common.add": "Add",
    "common.create": "Create",
    "common.loading": "Loading\u2026",
    "common.remove": "Remove",
    "common.optional": "optional",
    "common.unknown": "unknown",
    "common.retry": "Retry",
    "dialog.title": "Add workspace",
    "dialog.description": "Pick a local directory, or a directory on a server configured in Settings. Remote workspaces run every command and file operation on the remote machine.",
    "dialog.tab.local": "Local",
    "dialog.tab.remote": "Remote SSH",
    "dialog.local.note": "Local workspaces keep the existing local behavior; no SSH is involved.",
    "dialog.path": "Directory path",
    "dialog.go": "Go",
    "dialog.newFolder": "New folder",
    "dialog.folderName": "Folder name",
    "dialog.choose": "Choose this folder",
    "dialog.create": "Create remote workspace",
    "dialog.createDocker": "Create remote workspace + Docker",
    "dialog.emptyDirectory": "Empty directory",
    "dialog.remote.connection": "SSH connection",
    "dialog.remote.manageHint": "Connections are global. Manage them in Settings \u2192 Remote workspaces; pick one here.",
    "dialog.remote.emptyConnections": "No SSH connection yet. Add one in Settings \u2192 Remote workspaces.",
    "dialog.remote.note": "Commands, file reads/writes, grep/glob, background jobs, and terminals run remotely. The remote directory itself is the workspace path.",
    "dialog.docker.enable": "Create a Docker dev environment",
    "dialog.docker.sectionTitle": "Docker environment",
    "dialog.docker.image": "Base image",
    "dialog.docker.customImage": "Custom image",
    "dialog.docker.containerName": "Container name (blank uses dsh-<hash>)",
    "dialog.docker.installTools": "Install dev tools (git / ripgrep / ruff / python-lsp-server)",
    "dialog.docker.note": "The directory is mounted at the same absolute path; commands use docker exec and the terminal uses docker exec -it.",
    "dialog.docker.pythonNote": "The official Python 3.14 bookworm image already includes git and build tools; setup adds ruff and python-lsp-server.",
    "dialog.creating": "Creating remote workspace",
    "dialog.creatingDocker": "Pulling the image, creating the container, and installing tools can take 1\u20133 minutes",
    "dialog.elapsed": "{seconds}s elapsed",
    "dialog.remotePathError": "Remote path must be absolute, such as /home/user/project",
    "settings.title": "Remote workspaces",
    "settings.description": "SSH connections are global. Configure them once, then pick one when adding a workspace.",
    "settings.connections.title": "SSH connections",
    "settings.connections.description": "Credentials stay in this profile's plugin state. The key path is interpreted on the machine running DSH.",
    "settings.connections.add": "Add connection",
    "settings.connections.empty": "No SSH connection yet. Add one, then a new workspace only needs a selection.",
    "settings.connections.name": "Name",
    "settings.connections.host": "Host",
    "settings.connections.port": "Port",
    "settings.connections.user": "User",
    "settings.connections.auth": "Authentication",
    "settings.connections.authKey": "Private key",
    "settings.connections.authPassword": "Password",
    "settings.connections.authAgent": "ssh-agent / default key",
    "settings.connections.keyPath": "Local private-key path",
    "settings.connections.keyPathHint": "Readable inside the DSH container/host, for example /home/node/.ssh/id_ed25519",
    "settings.connections.secret": "Key passphrase / password (optional)",
    "settings.connections.secretHint": "When filled, it is stored in the local profile's 0600 state file.",
    "settings.connections.saveTest": "Save and test",
    "settings.connections.saved": "saved",
    "settings.connections.testing": "Testing connection\u2026",
    "settings.connections.ready": "Connected \xB7 {latency} ms",
    "settings.connections.readyDocker": "Connected \xB7 Docker {docker}",
    "settings.connections.failed": "Connection failed",
    "settings.connections.fingerprint": "Host fingerprint",
    "settings.connections.deleteConfirm": 'Delete connection "{name}"? Registered remote workspaces remain but cannot execute.',
    "settings.connections.formAdd": "Add SSH connection",
    "settings.connections.formEdit": "Edit SSH connection",
    "settings.workspaces.title": "Registered remote workspaces",
    "settings.workspaces.description": "Environment hash, container name, and full container ID for each workspace. Removing a registration never deletes the remote directory.",
    "settings.workspaces.empty": "No remote workspace yet. Use any Add workspace surface and choose Remote SSH.",
    "settings.workspaces.container": "Container",
    "settings.workspaces.containerId": "Container ID",
    "settings.workspaces.image": "Image",
    "settings.workspaces.hostMode": "Execution target: SSH host (no Docker environment)",
    "settings.workspaces.remove": "Remove registration",
    "settings.workspaces.removeContainer": "Remove and delete container",
    "settings.workspaces.removeConfirm": 'Remove "{title}"? {extra}',
    "settings.workspaces.removeExtra": "The container is deleted; the remote directory is kept.",
    "settings.workspaces.removeExtraHost": "Only the DSH workspace registration is removed.",
    "badge.remote": "Remote",
    "badge.tooltip.workspace": "Remote workspace: {path}",
    "badge.tooltip.ssh": "SSH: {user}@{host}:{port}",
    "badge.tooltip.container": "Container: {name}",
    "badge.tooltip.containerId": "Container ID: {id}",
    "badge.tooltip.image": "Image: {image} ({imageId})",
    "badge.tooltip.hostMode": "Execution target: SSH host",
    "badge.rowLabel": "Remote workspace",
    "environment.remote": "Remote workspace",
    "error.loadFailed": "Failed to load: {message}",
    "error.imageRequired": "Choose a base image or enter a custom image",
    "error.noConnection": "Choose an SSH connection first",
    "error.remotePath": "Remote path must be absolute, such as /home/user/project",
    "hover.remote": "Remote",
    "hover.local": "Local",
    "hover.remoteDocker": "Remote \xB7 Docker",
    "hover.remoteSsh": "Remote \xB7 SSH",
    "settings.git.title": "Git credentials",
    "settings.git.description": "Configure a provider username and token once. Every local, SSH and Docker workspace reuses it for git push/pull/fetch. The token stays in the local DSH state.json (0600) and is never returned to the browser.",
    "settings.git.add": "Add credential",
    "settings.git.empty": "No Git credentials configured.",
    "settings.git.formAdd": "Add Git provider",
    "settings.git.formEdit": "Edit Git provider",
    "settings.git.name": "Name",
    "settings.git.namePlaceholder": "e.g. GitHub work account",
    "settings.git.kind": "Provider",
    "settings.git.kinds.github": "GitHub",
    "settings.git.kinds.gitlab": "GitLab",
    "settings.git.kinds.gitee": "Gitee",
    "settings.git.kinds.custom": "Custom",
    "settings.git.host": "Host",
    "settings.git.hostPlaceholder": "github.com",
    "settings.git.username": "Username",
    "settings.git.usernamePlaceholder": "Git provider username",
    "settings.git.token": "Token",
    "settings.git.tokenHint": "Stored locally in 0600 state.json; never sent to the browser or workspace config.",
    "settings.git.tokenSavedHint": "A token is already saved; leave blank to keep it.",
    "settings.git.tokenPlaceholder": "Paste a personal access token",
    "settings.git.tokenSavedPlaceholder": "Saved; leave blank to keep",
    "settings.git.save": "Save credential",
    "settings.git.saved": "credential saved",
    "settings.git.deleteConfirm": 'Delete Git credential "{name}"?',
    "settings.git.tokenStored": "Token saved",
    "settings.git.tokenMissing": "Token missing",
    "git.currentBranch": "Current branch",
    "git.searchBranches": "Search branches\u2026",
    "git.newBranch": "New branch",
    "git.branchName": "New branch name",
    "git.create": "Create and switch",
    "git.noBranches": "No matching branches",
    "git.graph": "Commit graph",
    "git.editPanel": "Edit panel",
    "edit.title": "Edit",
    "edit.guide": "Open the file editor and Git commit graph in the right sidebar",
    "edit.open": "Open the right-side editor",
    "edit.files": "Files",
    "edit.graph": "Commit graph",
    "edit.unsaved": "Unsaved",
    "edit.save": "Save",
    "edit.pickFile": "Pick a file from the left",
    "edit.noWorkspace": "This session has no working directory",
    "edit.noGraph": "No commits yet",
    "edit.branch": "Branch",
    "settings.convert.title": "Convert workspace",
    "settings.convert.description": "Convert a workspace between local and remote. Local \u2192 remote can create Docker; remote \u2192 local only extracts files. Both copies are kept by default; source files are removed only when you explicitly check deletion.",
    "settings.convert.source": "Source workspace",
    "settings.convert.chooseSource": "Choose a workspace to convert",
    "settings.convert.direction": "Direction",
    "settings.convert.toLocal": "Remote \u2192 local (extract files only)",
    "settings.convert.toRemote": "Local \u2192 remote",
    "settings.convert.toLocalHint": "Copy remote files to local only; no Docker and no remote environment configuration.",
    "settings.convert.toRemoteHint": "Copy local files to remote; optionally create a Docker dev container.",
    "settings.convert.remotePath": "Remote target path",
    "settings.convert.localPath": "Local target path",
    "settings.convert.titlePlaceholder": "Defaults to the source workspace name",
    "settings.convert.connection": "SSH connection",
    "settings.convert.chooseConnection": "Choose a connection",
    "settings.convert.image": "Docker image",
    "settings.convert.docker": "Create a Docker dev container",
    "settings.convert.filesOnlyTitle": "Remote \u2192 local extracts files only",
    "settings.convert.filesOnly": "The conversion copies files to local and registers a local workspace; it creates no Docker container and keeps no remote container configuration.",
    "settings.convert.copySessions": "Copy Chat Sessions",
    "settings.convert.copySessionsHint": "Copy ordinary Session history from the source into the target and rewrite the Session cwd to the target path.",
    "settings.convert.deleteSource": "Delete the source workspace (including files)",
    "settings.convert.deleteSourceHint": "Off by default, keeping both copies. Source files and registration are deleted only after a successful copy; this cannot be undone.",
    "settings.convert.targetRequired": "Enter a target path",
    "settings.convert.connectionRequired": "Choose an SSH connection",
    "settings.convert.deleteConfirm": 'Delete source workspace "{name}" and its files? After a successful copy the source files are removed permanently.',
    "settings.convert.working": "Converting\u2026",
    "settings.convert.done": "Conversion complete",
    "settings.convert.sessionsCopied": "{count} Sessions copied",
    "settings.convert.sourceDeleted": "source deleted",
    "settings.convert.runLocal": "Extract to local",
    "settings.convert.runRemote": "Convert to remote"
  }
};

// src/client/i18n.js
var NAMESPACE = "remote-workspaces";
function interpolate(text, params) {
  if (typeof text !== "string" || params === void 0) return text;
  return text.replace(/\{(\w+)\}/gu, (match, key) => params[key] === void 0 ? match : String(params[key]));
}
function installLocale(ctx) {
  const register = (locale, dict) => {
    try {
      ctx.locale.register(NAMESPACE, locale, dict);
    } catch {
    }
  };
  register("zh", zh_default.ui);
  register("en", en_default.ui);
  const bound = ctx.locale.bind(NAMESPACE);
  return (key, params) => interpolate(bound(key), params);
}

// src/client/SettingsSection.jsx
var import_react5 = require("react");

// src/client/api.js
var import_react2 = require("react");
async function rpc(endpoint, payload = {}) {
  const url = new URL("api/dsh-remote-workspaces/rpc", document.baseURI);
  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ endpoint, payload })
    });
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : String(error));
  }
  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`HTTP ${response.status}`);
  }
  if (data?.ok !== true) throw new Error(data?.error?.message ?? `HTTP ${response.status}`);
  return data.value;
}
var descriptorPromise;
var descriptorValue = { connections: [], workspaces: [], images: [] };
var descriptorListeners = /* @__PURE__ */ new Set();
function loadDescriptors(force = false) {
  if (force) descriptorPromise = void 0;
  if (descriptorPromise === void 0) {
    descriptorPromise = rpc("descriptors").then((value) => {
      descriptorValue = value;
      for (const listener of descriptorListeners) listener();
      return value;
    }).catch(() => descriptorValue);
  }
  return descriptorPromise;
}
function invalidateDescriptors() {
  descriptorPromise = void 0;
  void loadDescriptors(true);
}
function useDescriptors() {
  const [value, setValue] = (0, import_react2.useState)(descriptorValue);
  (0, import_react2.useEffect)(() => {
    let alive = true;
    loadDescriptors().then((next) => {
      if (alive) setValue(next);
    });
    const listener = () => setValue(descriptorValue);
    descriptorListeners.add(listener);
    return () => {
      alive = false;
      descriptorListeners.delete(listener);
    };
  }, []);
  return value;
}
function projectedString(values, key) {
  if (values === void 0 || values === null) return void 0;
  const value = values[key];
  return typeof value === "string" ? value : void 0;
}
function sessionWorkingDirectory(sessions, sessionId) {
  const state = sessions?.list?.getSnapshot?.();
  if (state === void 0) return void 0;
  return projectedString(state.projectionsBySession?.[sessionId]?.values, "workingDirectory") ?? projectedString(state.byId?.[sessionId]?.projectionValues, "workingDirectory") ?? state.byId?.[sessionId]?.cwd;
}
function matchRemoteWorkspace(cwd, workspaces) {
  if (typeof cwd !== "string") return null;
  return workspaces.find((record) => cwd === record.remotePath || cwd.startsWith(`${record.remotePath}/`)) ?? null;
}
function useSessionRemoteInfo(sessions, sessionId) {
  const descriptors = useDescriptors();
  return matchRemoteWorkspace(sessionWorkingDirectory(sessions, sessionId), descriptors.workspaces ?? []);
}
function shortContainerId(value) {
  return typeof value === "string" ? value.replace(/^sha256:/u, "").slice(0, 12) : "";
}
function remoteTooltip(info, t) {
  if (!info) return "";
  const lines = [t("badge.tooltip.workspace", { path: info.remotePath })];
  if (info.connection) lines.push(t("badge.tooltip.ssh", info.connection));
  if (info.docker) {
    lines.push(t("badge.tooltip.container", { name: info.docker.containerName }));
    lines.push(t("badge.tooltip.containerId", { id: info.docker.containerId }));
    lines.push(t("badge.tooltip.image", { image: info.docker.image, imageId: info.docker.imageId }));
  } else {
    lines.push(t("badge.tooltip.hostMode"));
  }
  return lines.join("\n");
}

// src/client/ui.jsx
var import_react3 = require("react");

// src/client/styles.css
var styles_default = '/* Remote workspaces \u2014 one small design layer over DSH theme tokens.\n   Spacing uses a 4px scale; cards and controls share the same rhythm. */\n\n.drw-dialog,\n.drw-settings,\n.drw-row-badge-host,\n.drw-session-chip-host {\n  --drw-space-1: 4px;\n  --drw-space-2: 8px;\n  --drw-space-3: 12px;\n  --drw-space-4: 16px;\n  --drw-space-5: 20px;\n  --drw-space-6: 24px;\n  --drw-radius-sm: 6px;\n  --drw-radius-md: 10px;\n  --drw-radius-lg: 14px;\n  font-size: 13px;\n  line-height: 1.45;\n  color: var(--dsw-alias-label-primary);\n}\n\n.drw-dialog {\n  width: min(780px, calc(100vw - 32px));\n  max-height: min(86vh, 900px);\n  padding: 0;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: var(--drw-radius-lg);\n  background: var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-layer-1));\n  color: var(--dsw-alias-label-primary);\n  box-shadow: 0 24px 64px rgba(0, 0, 0, .28);\n  overflow: hidden;\n}\n\n.drw-dialog::backdrop {\n  background: var(--dsw-alias-bg-mask-1, rgba(0, 0, 0, .42));\n  backdrop-filter: blur(2px);\n}\n\n.drw-dialog-shell {\n  display: flex;\n  flex-direction: column;\n  max-height: inherit;\n}\n\n.drw-dialog-head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: var(--drw-space-4);\n  padding: var(--drw-space-5) var(--drw-space-6) var(--drw-space-3);\n}\n\n.drw-dialog-title {\n  margin: 0;\n  font-size: 16px;\n  font-weight: 650;\n  letter-spacing: .1px;\n}\n\n.drw-dialog-description {\n  margin: var(--drw-space-1) 0 0;\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 12px;\n  line-height: 1.5;\n}\n\n.drw-dialog-body {\n  flex: 1 1 auto;\n  min-height: 0;\n  overflow: auto;\n  padding: var(--drw-space-2) var(--drw-space-6) var(--drw-space-5);\n  display: flex;\n  flex-direction: column;\n  gap: var(--drw-space-4);\n}\n\n.drw-dialog-foot {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: var(--drw-space-3);\n  padding: var(--drw-space-3) var(--drw-space-6);\n  border-top: 1px solid var(--dsw-alias-border-l1);\n  background: var(--dsw-alias-bg-layer-1);\n}\n\n.drw-tabs {\n  display: flex;\n  gap: var(--drw-space-2);\n  padding: 0 var(--drw-space-6);\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n}\n\n.drw-tab {\n  appearance: none;\n  border: 0;\n  border-bottom: 2px solid transparent;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  padding: var(--drw-space-2) var(--drw-space-1) 10px;\n  margin-bottom: -1px;\n  font-size: 13px;\n  cursor: pointer;\n}\n\n.drw-tab:hover { color: var(--dsw-alias-label-primary); }\n.drw-tab[aria-selected="true"] {\n  color: var(--dsw-alias-label-primary);\n  border-bottom-color: var(--dsw-alias-brand-primary);\n  font-weight: 600;\n}\n\n/* Controls */\n.drw-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: var(--drw-space-2);\n  min-height: 30px;\n  padding: 0 var(--drw-space-3);\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: var(--drw-radius-sm);\n  background: var(--dsw-alias-button-elevated-fill, var(--dsw-alias-bg-layer-2));\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 13px;\n  cursor: pointer;\n  white-space: nowrap;\n}\n\n.drw-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }\n.drw-btn:disabled { opacity: .5; cursor: default; }\n.drw-btn-sm { min-height: 26px; padding: 0 var(--drw-space-2); font-size: 12px; }\n.drw-btn-primary { border-color: transparent; background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary)); color: var(--dsw-alias-label-on-color, #fff); font-weight: 600; }\n.drw-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover, var(--dsw-alias-brand-primary)); }\n.drw-btn-ghost { border-color: transparent; background: transparent; color: var(--dsw-alias-label-secondary); }\n.drw-btn-ghost:hover:not(:disabled) { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-interactive-bg-hover); }\n.drw-btn-danger { color: var(--dsw-alias-state-error-primary); }\n.drw-btn-danger:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover-danger, var(--dsw-alias-interactive-bg-hover)); }\n\n.drw-icon-button {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 28px;\n  height: 28px;\n  border: 0;\n  border-radius: var(--drw-radius-sm);\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  cursor: pointer;\n  font-size: 16px;\n}\n.drw-icon-button:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n\n.drw-input {\n  width: 100%;\n  box-sizing: border-box;\n  min-height: 32px;\n  padding: 0 var(--drw-space-2);\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: var(--drw-radius-sm);\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 13px;\n  outline: none;\n}\n\n.drw-input:focus {\n  border-color: var(--dsw-alias-border-selected, var(--dsw-alias-brand-primary));\n  box-shadow: 0 0 0 2px var(--dsw-alias-appearance-selected-fill, transparent);\n}\n\n.drw-select { padding-right: var(--drw-space-4); }\n\n.drw-field {\n  display: flex;\n  flex-direction: column;\n  gap: var(--drw-space-1);\n  min-width: 0;\n}\n\n.drw-field-label {\n  color: var(--dsw-alias-label-secondary);\n  font-size: 12px;\n  font-weight: 500;\n}\n\n.drw-field-hint { color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 1.4; }\n.drw-field-error { color: var(--dsw-alias-state-error-primary); font-size: 11px; }\n\n.drw-check {\n  display: flex;\n  align-items: flex-start;\n  gap: var(--drw-space-2);\n  cursor: pointer;\n}\n\n.drw-check input { margin: 2px 0 0; }\n.drw-check-copy { display: flex; flex-direction: column; gap: 2px; }\n.drw-check-label { font-size: 13px; }\n\n/* Layout */\n.drw-stack { display: flex; flex-direction: column; gap: var(--drw-space-3); }\n.drw-row { display: flex; align-items: center; gap: var(--drw-space-2); min-width: 0; }\n.drw-row-between { justify-content: space-between; }\n.drw-grow { flex: 1 1 auto; min-width: 0; }\n.drw-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--drw-space-3); }\n.drw-grid-3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--drw-space-3); }\n\n.drw-section {\n  display: flex;\n  flex-direction: column;\n  gap: var(--drw-space-3);\n  padding: var(--drw-space-4);\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: var(--drw-radius-md);\n  background: var(--dsw-alias-bg-layer-1);\n}\n\n.drw-section-head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: var(--drw-space-3);\n}\n\n.drw-section-copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }\n.drw-section-title { margin: 0; font-size: 14px; font-weight: 600; }\n.drw-section-description { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; }\n.drw-section-actions { display: flex; align-items: center; gap: var(--drw-space-2); flex-shrink: 0; }\n\n.drw-callout {\n  display: flex;\n  flex-direction: column;\n  gap: var(--drw-space-1);\n  padding: var(--drw-space-2) var(--drw-space-3);\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: var(--drw-radius-sm);\n  background: var(--dsw-alias-bg-layer-2);\n  font-size: 12px;\n}\n.drw-callout-error { border-color: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-state-error-primary); }\n.drw-callout-success { border-color: var(--dsw-alias-state-success-primary); color: var(--dsw-alias-state-success-primary); }\n.drw-callout-title { font-weight: 600; }\n.drw-callout-body { color: inherit; white-space: pre-wrap; word-break: break-word; }\n\n.drw-empty {\n  padding: var(--drw-space-5) var(--drw-space-3);\n  text-align: center;\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 12px;\n  border: 1px dashed var(--dsw-alias-border-l2);\n  border-radius: var(--drw-radius-md);\n}\n\n.drw-list {\n  display: flex;\n  flex-direction: column;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: var(--drw-radius-md);\n  overflow: hidden;\n  max-height: 280px;\n  overflow-y: auto;\n  background: var(--dsw-alias-bg-layer-1);\n}\n\n.drw-list-item {\n  display: flex;\n  align-items: center;\n  gap: var(--drw-space-2);\n  width: 100%;\n  box-sizing: border-box;\n  border: 0;\n  background: transparent;\n  color: var(--dsw-alias-label-primary);\n  text-align: left;\n  padding: 7px 10px;\n  font: inherit;\n  font-size: 13px;\n  cursor: pointer;\n}\n.drw-list-item:hover { background: var(--dsw-alias-interactive-bg-hover); }\n.drw-list-item + .drw-list-item { border-top: 1px solid var(--dsw-alias-border-l1); }\n.drw-list-item[data-hidden="true"] { color: var(--dsw-alias-label-tertiary); }\n.drw-list-icon { width: 16px; text-align: center; flex-shrink: 0; }\n\n.drw-crumbs { display: flex; flex-wrap: wrap; align-items: center; gap: 2px; color: var(--dsw-alias-label-tertiary); font-size: 12px; }\n.drw-crumb { border: 0; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; padding: 1px 3px; border-radius: var(--drw-radius-sm); font-size: 12px; }\n.drw-crumb:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n\n.drw-note { color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 1.5; }\n.drw-mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; }\n.drw-code { display: inline-block; max-width: 100%; padding: 1px 5px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 5px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; word-break: break-all; }\n\n.drw-connection {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: var(--drw-space-3);\n  padding: var(--drw-space-3);\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: var(--drw-radius-md);\n  background: var(--dsw-alias-bg-layer-1);\n}\n.drw-connection + .drw-connection { margin-top: var(--drw-space-2); }\n.drw-connection-main { display: flex; flex-direction: column; gap: 3px; min-width: 0; }\n.drw-connection-title { font-weight: 600; }\n.drw-connection-meta { color: var(--dsw-alias-label-tertiary); font-size: 12px; word-break: break-all; }\n.drw-connection-actions { display: flex; align-items: center; gap: var(--drw-space-1); flex-shrink: 0; }\n.drw-connection-status { font-size: 12px; color: var(--dsw-alias-label-tertiary); margin-top: var(--drw-space-1); }\n.drw-connection-status[data-kind="success"] { color: var(--dsw-alias-state-success-primary); }\n.drw-connection-status[data-kind="error"] { color: var(--dsw-alias-state-error-primary); }\n\n.drw-workspace {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: var(--drw-space-3);\n  padding: var(--drw-space-3);\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: var(--drw-radius-md);\n  background: var(--dsw-alias-bg-layer-1);\n}\n.drw-workspace + .drw-workspace { margin-top: var(--drw-space-2); }\n.drw-workspace-main { display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 1 1 auto; }\n.drw-workspace-title { font-weight: 600; }\n.drw-workspace-meta { color: var(--dsw-alias-label-tertiary); font-size: 12px; word-break: break-all; }\n.drw-workspace-actions { display: flex; gap: var(--drw-space-1); flex-shrink: 0; }\n\n.drw-spinner-wrap { display: inline-flex; align-items: center; gap: var(--drw-space-2); color: var(--dsw-alias-label-tertiary); }\n.drw-spinner { width: 12px; height: 12px; border-radius: 50%; border: 2px solid var(--dsw-alias-border-l3); border-top-color: var(--dsw-alias-brand-primary); animation: drw-spin .8s linear infinite; display: inline-block; }\n@keyframes drw-spin { to { transform: rotate(360deg); } }\n\n/* Settings page */\n.drw-settings {\n  display: flex;\n  flex-direction: column;\n  gap: var(--drw-space-5);\n  max-width: 820px;\n  padding: var(--drw-space-2) 0 var(--drw-space-6);\n}\n.drw-settings-head { display: flex; flex-direction: column; gap: var(--drw-space-1); }\n.drw-settings-title { margin: 0; font-size: 18px; font-weight: 650; }\n.drw-settings-description { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; }\n\n.drw-divider { border: 0; border-top: 1px solid var(--dsw-alias-border-l1); margin: 0; }\n\n@media (max-width: 640px) {\n  .drw-grid-2, .drw-grid-3 { grid-template-columns: 1fr; }\n  .drw-dialog-head, .drw-dialog-body, .drw-dialog-foot, .drw-tabs { padding-left: var(--drw-space-4); padding-right: var(--drw-space-4); }\n}\n\n/* Remote Git branch switcher and right-sidebar editor. */\n.drw-branch-root { position: relative; display: flex; justify-content: flex-start; margin: 2px 0 0; }\n.drw-branch-pill { display: inline-flex; align-items: center; gap: 6px; max-width: min(360px, 70vw); height: 24px; padding: 0 9px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: 999px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font: inherit; font-size: 11px; cursor: pointer; }\n.drw-branch-pill:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.drw-branch-icon { color: var(--dsw-alias-label-tertiary); font-size: 13px; }\n.drw-branch-name { color: var(--dsw-alias-label-primary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.drw-branch-meta { color: var(--dsw-alias-label-tertiary); white-space: nowrap; }\n.drw-branch-pop { position: absolute; z-index: 40; left: 0; bottom: calc(100% + 6px); width: min(380px, calc(100vw - 24px)); max-height: min(440px, 60vh); display: flex; flex-direction: column; padding: 8px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-lg); background: var(--dsw-alias-bg-layer-1); box-shadow: var(--dsw-elevation-prominent); }\n.drw-branch-pop-head { display: flex; gap: 6px; padding: 2px 2px 8px; }\n.drw-input { flex: 1; min-width: 0; height: 28px; padding: 0 8px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; }\n.drw-mini-btn { height: 28px; min-width: 28px; padding: 0 8px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; cursor: pointer; }\n.drw-mini-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.drw-mini-btn:disabled { opacity: .45; cursor: default; }\n.drw-branch-create { display: flex; gap: 6px; padding: 0 2px 8px; }\n.drw-branch-list { overflow-y: auto; min-height: 0; }\n.drw-branch-row { display: grid; grid-template-columns: 18px minmax(0, 1fr) auto; align-items: center; gap: 6px; width: 100%; padding: 5px 6px; border: 0; border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; text-align: left; cursor: pointer; }\n.drw-branch-row:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.drw-branch-row.is-current { color: var(--dsw-alias-label-primary); }\n.drw-branch-row-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.drw-branch-track { color: var(--dsw-alias-label-tertiary); font-size: 10px; }\n.drw-branch-mark { color: var(--dsw-alias-label-tertiary); text-align: center; }\n.drw-branch-pop-foot { display: flex; justify-content: space-between; gap: 8px; border-top: 0.5px solid var(--dsw-alias-border-l3); margin-top: 6px; padding: 7px 2px 1px; }\n.drw-link-btn { border: 0; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 11px; cursor: pointer; padding: 2px 4px; }\n.drw-link-btn:hover { color: var(--dsw-alias-label-primary); text-decoration: underline; }\n.drw-empty-line { padding: 10px 6px; color: var(--dsw-alias-label-tertiary); font-size: 12px; }\n.drw-header-edit { width: 26px; height: 26px; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-secondary); font-size: 15px; cursor: pointer; }\n.drw-header-edit:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n\n.drw-edit-panel { display: flex; flex-direction: column; min-width: 0; min-height: 0; height: 100%; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-size: 12px; }\n.drw-edit-toolbar { display: flex; align-items: center; gap: 4px; padding: 6px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); }\n.drw-edit-tab { border: 0; border-radius: var(--dsw-radius-sm); background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 12px; padding: 4px 7px; cursor: pointer; }\n.drw-edit-tab.is-active { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.drw-edit-spacer { flex: 1; }\n.drw-edit-dirty { color: var(--dsw-alias-label-tertiary); font-size: 11px; margin-right: 4px; }\n.drw-edit-error { padding: 6px 10px; color: var(--dsw-alias-label-error); background: var(--dsw-alias-bg-error); font-size: 11px; white-space: pre-wrap; }\n.drw-edit-body { display: flex; min-height: 0; flex: 1; }\n.drw-file-tree { width: 180px; min-width: 120px; overflow: auto; border-right: 0.5px solid var(--dsw-alias-border-l3); padding: 4px; }\n.drw-file-tree-path { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-size: 10px; padding: 3px 5px 6px; }\n.drw-file-row { display: flex; gap: 5px; align-items: center; width: 100%; border: 0; border-radius: var(--dsw-radius-sm); padding: 4px 5px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; text-align: left; cursor: pointer; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.drw-file-row:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.drw-file-row.is-current { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.drw-file-glyph { color: var(--dsw-alias-label-tertiary); width: 10px; flex: none; }\n.drw-editor-pane { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; }\n.drw-editor-path { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 6px 8px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); color: var(--dsw-alias-label-tertiary); font-size: 10px; }\n.drw-editor-text { flex: 1; min-height: 160px; width: 100%; resize: none; border: 0; outline: none; padding: 8px 10px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; line-height: 1.55; tab-size: 2; }\n.drw-edit-empty { padding: 24px 12px; color: var(--dsw-alias-label-tertiary); font-size: 12px; text-align: center; }\n.drw-graph-view { display: flex; flex: 1; min-height: 0; }\n.drw-graph-side { width: 180px; min-width: 120px; overflow: auto; border-right: 0.5px solid var(--dsw-alias-border-l3); padding: 6px; }\n.drw-graph-title { color: var(--dsw-alias-label-tertiary); font-size: 10px; padding: 2px 4px 8px; }\n.drw-graph-branch { display: flex; gap: 5px; align-items: center; padding: 4px 5px; border-radius: var(--dsw-radius-sm); color: var(--dsw-alias-label-secondary); font-size: 11px; overflow: hidden; }\n.drw-graph-branch.is-current { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-interactive-bg-hover); }\n.drw-graph-branch span:nth-child(2) { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.drw-graph-track { margin-left: auto; color: var(--dsw-alias-label-tertiary); font-size: 9px; }\n.drw-graph-log { flex: 1; min-width: 0; margin: 0; overflow: auto; padding: 8px 10px; color: var(--dsw-alias-label-secondary); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11px; line-height: 1.6; white-space: pre; }\n.drw-convert-direction { display: flex; align-items: center; min-height: 30px; padding: 0 2px; color: var(--dsw-alias-label-primary); font-size: 12px; }\n';

// src/client/ui.jsx
function Styles() {
  return h("style", null, styles_default);
}
function Icon({ size = 14, children }) {
  return h("svg", {
    width: size,
    height: size,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.3,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
    focusable: "false"
  }, children);
}
function FolderIcon({ size }) {
  return h(Icon, { size }, h("path", { d: "M2 4.5A1.5 1.5 0 0 1 3.5 3h2.6l1.4 1.6h5A1.5 1.5 0 0 1 14 6.1v6.4A1.5 1.5 0 0 1 12.5 14h-9A1.5 1.5 0 0 1 2 12.5z" }));
}
function TerminalIcon({ size }) {
  return h(
    Icon,
    { size },
    h("rect", { x: 2.5, y: 2.5, width: 11, height: 11, rx: 1.4 }),
    h("path", { d: "M5.2 6.4 6.8 8l-1.6 1.6M8 9.6h2.8" })
  );
}
function ContainerIcon({ size }) {
  return h(
    Icon,
    { size },
    h("rect", { x: 2.5, y: 3.2, width: 11, height: 9.6, rx: 1.3 }),
    h("path", { d: "M5.2 6.1v4M8 6.1v4M10.8 6.1v4" })
  );
}
function Spinner({ label }) {
  return h(
    "span",
    { className: "drw-spinner-wrap", role: "status" },
    h("span", { className: "drw-spinner", "aria-hidden": "true" }),
    label ? h("span", null, label) : null
  );
}
function Button({ variant = "secondary", size = "md", busy = false, children, ...rest }) {
  return h("button", {
    ...rest,
    type: rest.type ?? "button",
    className: `drw-btn drw-btn-${variant} drw-btn-${size}${rest.className ? ` ${rest.className}` : ""}`,
    disabled: rest.disabled || busy
  }, busy ? h(Spinner) : null, children);
}
function IconButton({ label, children, ...rest }) {
  return h("button", {
    ...rest,
    type: "button",
    className: "drw-icon-button",
    "aria-label": label,
    title: label
  }, children);
}
function Field({ label, hint, error, children, className = "" }) {
  return h(
    "label",
    { className: `drw-field ${className}`.trim() },
    h("span", { className: "drw-field-label" }, label),
    children,
    hint ? h("span", { className: "drw-field-hint" }, hint) : null,
    error ? h("span", { className: "drw-field-error" }, error) : null
  );
}
function Input(props) {
  return h("input", { ...props, className: `drw-input${props.className ? ` ${props.className}` : ""}` });
}
function Select({ children, ...props }) {
  return h("select", { ...props, className: `drw-input drw-select${props.className ? ` ${props.className}` : ""}` }, children);
}
function Checkbox({ label, hint, ...props }) {
  return h(
    "label",
    { className: "drw-check" },
    h("input", { ...props, type: "checkbox" }),
    h(
      "span",
      { className: "drw-check-copy" },
      h("span", { className: "drw-check-label" }, label),
      hint ? h("span", { className: "drw-field-hint" }, hint) : null
    )
  );
}
function Callout({ tone = "info", title, children }) {
  return h(
    "div",
    { className: `drw-callout drw-callout-${tone}`, role: tone === "error" ? "alert" : "status" },
    title ? h("div", { className: "drw-callout-title" }, title) : null,
    children ? h("div", { className: "drw-callout-body" }, children) : null
  );
}
function Section({ title, description, actions, children, className = "" }) {
  return h(
    "section",
    { className: `drw-section ${className}`.trim() },
    title || actions ? h(
      "div",
      { className: "drw-section-head" },
      h(
        "div",
        { className: "drw-section-copy" },
        title ? h("h3", { className: "drw-section-title" }, title) : null,
        description ? h("p", { className: "drw-section-description" }, description) : null
      ),
      actions ? h("div", { className: "drw-section-actions" }, actions) : null
    ) : null,
    children
  );
}
function Empty({ children }) {
  return h("div", { className: "drw-empty" }, children);
}
function Modal({ open, title, description, closeLabel = "Close", onClose, children, footer, width = "md" }) {
  const ref = (0, import_react3.useRef)(null);
  (0, import_react3.useEffect)(() => {
    const dialog = ref.current;
    if (dialog === null) return;
    if (open && !dialog.open) {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);
  if (!open) return null;
  return h(
    "dialog",
    {
      ref,
      className: `drw-dialog drw-dialog-${width}`,
      onCancel: (event) => {
        event.preventDefault();
        onClose();
      },
      onMouseDown: (event) => {
        if (event.target === event.currentTarget) onClose();
      },
      "aria-label": title
    },
    h(Styles),
    h(
      "div",
      { className: "drw-dialog-shell" },
      h(
        "header",
        { className: "drw-dialog-head" },
        h(
          "div",
          null,
          h("h2", { className: "drw-dialog-title" }, title),
          description ? h("p", { className: "drw-dialog-description" }, description) : null
        ),
        h(IconButton, { label: closeLabel, onClick: onClose }, "\u2715")
      ),
      children,
      footer ? h("footer", { className: "drw-dialog-foot" }, footer) : null
    )
  );
}

// src/client/ConversionPanel.jsx
var import_react4 = require("react");
function ConversionPanel({ descriptors, t }) {
  const [options, setOptions] = (0, import_react4.useState)([]);
  const [sourceId, setSourceId] = (0, import_react4.useState)("");
  const [targetPath, setTargetPath] = (0, import_react4.useState)("");
  const [connectionId, setConnectionId] = (0, import_react4.useState)(descriptors.connections?.[0]?.id ?? "");
  const [docker, setDocker] = (0, import_react4.useState)(false);
  const [image, setImage] = (0, import_react4.useState)(descriptors.images?.[0]?.image ?? "python:3.14-bookworm");
  const [title, setTitle] = (0, import_react4.useState)("");
  const [copySessions, setCopySessions] = (0, import_react4.useState)(true);
  const [deleteSource, setDeleteSource] = (0, import_react4.useState)(false);
  const [busy, setBusy] = (0, import_react4.useState)(false);
  const [error, setError] = (0, import_react4.useState)("");
  const [result, setResult] = (0, import_react4.useState)(null);
  const source = options.find((option) => option.workspaceId === sourceId);
  const mode = source?.remote ? "to-local" : "to-remote";
  const load = (0, import_react4.useCallback)(async () => {
    try {
      setOptions(await rpc("workspace.options"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }, []);
  (0, import_react4.useEffect)(() => {
    void load();
  }, [load]);
  (0, import_react4.useEffect)(() => {
    if (sourceId === "" && options.length > 0) setSourceId(options[0].workspaceId);
  }, [options, sourceId]);
  const convert = async () => {
    if (busy || source === void 0) return;
    if (targetPath.trim() === "") {
      setError(t("settings.convert.targetRequired"));
      return;
    }
    if (mode === "to-remote" && connectionId === "") {
      setError(t("settings.convert.connectionRequired"));
      return;
    }
    if (deleteSource && !window.confirm(t("settings.convert.deleteConfirm", { name: source.title }))) return;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const value = await rpc("workspace.convert", {
        sourceWorkspaceId: source.workspaceId,
        mode,
        targetPath: targetPath.trim(),
        connectionId: mode === "to-remote" ? connectionId : void 0,
        docker: mode === "to-remote" && docker ? { enabled: true, image, installTools: true } : void 0,
        title: title.trim() || void 0,
        copySessions,
        deleteSource,
        deleteSourceFiles: deleteSource
      });
      setResult(value);
      setTitle("");
      invalidateDescriptors();
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };
  return h(
    Section,
    {
      title: t("settings.convert.title"),
      description: t("settings.convert.description")
    },
    h(
      "div",
      { className: "drw-grid-2" },
      h(
        Field,
        { label: t("settings.convert.source") },
        h(
          Select,
          { value: sourceId, onChange: (event) => {
            setSourceId(event.target.value);
            setTargetPath("");
            setResult(null);
          } },
          h("option", { value: "" }, t("settings.convert.chooseSource")),
          options.map((option) => h(
            "option",
            { key: option.workspaceId, value: option.workspaceId },
            `${option.title} \xB7 ${option.remote ? "Remote" : "Local"} \xB7 ${option.path}`
          ))
        )
      ),
      h(
        Field,
        { label: t("settings.convert.direction"), hint: mode === "to-local" ? t("settings.convert.toLocalHint") : t("settings.convert.toRemoteHint") },
        h("div", { className: "drw-convert-direction" }, mode === "to-local" ? t("settings.convert.toLocal") : t("settings.convert.toRemote"))
      ),
      h(
        Field,
        { label: mode === "to-remote" ? t("settings.convert.remotePath") : t("settings.convert.localPath") },
        h(Input, { value: targetPath, placeholder: mode === "to-remote" ? "/home/user/project" : "/home/user/project", onChange: (event) => setTargetPath(event.target.value) })
      ),
      h(
        Field,
        { label: t("settings.convert.title") },
        h(Input, { value: title, placeholder: source?.title ?? t("settings.convert.titlePlaceholder"), onChange: (event) => setTitle(event.target.value) })
      ),
      mode === "to-remote" ? h(
        Field,
        { label: t("settings.convert.connection") },
        h(
          Select,
          { value: connectionId, onChange: (event) => setConnectionId(event.target.value) },
          h("option", { value: "" }, t("settings.convert.chooseConnection")),
          (descriptors.connections ?? []).map((connection) => h("option", { key: connection.id, value: connection.id }, `${connection.name} \xB7 ${connection.user}@${connection.host}`))
        )
      ) : h("div"),
      mode === "to-remote" ? h(
        Field,
        { label: t("settings.convert.image") },
        h(Input, { value: image, onChange: (event) => setImage(event.target.value) })
      ) : h("div")
    ),
    mode === "to-remote" ? h(Checkbox, { label: t("settings.convert.docker"), checked: docker, onChange: (event) => setDocker(event.target.checked) }) : h(Callout, { tone: "info", title: t("settings.convert.filesOnlyTitle") }, t("settings.convert.filesOnly")),
    h(Checkbox, { label: t("settings.convert.copySessions"), hint: t("settings.convert.copySessionsHint"), checked: copySessions, onChange: (event) => setCopySessions(event.target.checked) }),
    h(Checkbox, { label: t("settings.convert.deleteSource"), hint: t("settings.convert.deleteSourceHint"), checked: deleteSource, onChange: (event) => setDeleteSource(event.target.checked) }),
    error ? h(Callout, { tone: "error" }, error) : null,
    result ? h(
      Callout,
      { tone: "success", title: t("settings.convert.done") },
      `${result.targetPath} \xB7 ${t("settings.convert.sessionsCopied", { count: result.sessionsCopied })}${result.sourceDeleted ? ` \xB7 ${t("settings.convert.sourceDeleted")}` : ""}`
    ) : null,
    h(
      "div",
      { className: "drw-row", style: { justifyContent: "flex-end" } },
      busy ? h(Spinner, { label: t("settings.convert.working") }) : null,
      h(
        Button,
        { variant: "primary", busy, disabled: source === void 0, onClick: () => void convert() },
        mode === "to-local" ? t("settings.convert.runLocal") : t("settings.convert.runRemote")
      )
    )
  );
}

// src/client/SettingsSection.jsx
function ConnectionForm({ editor, setEditor, busy, onSave, onCancel, t }) {
  return h(
    Section,
    {
      title: editor.id ? t("settings.connections.formEdit") : t("settings.connections.formAdd")
    },
    h(
      "div",
      { className: "drw-grid-2" },
      h(
        Field,
        { label: t("settings.connections.name") },
        h(Input, { value: editor.name, placeholder: "my-server", onChange: (event) => setEditor({ ...editor, name: event.target.value }) })
      ),
      h(
        Field,
        { label: t("settings.connections.host") },
        h(Input, { value: editor.host, placeholder: "server.example.com", onChange: (event) => setEditor({ ...editor, host: event.target.value }) })
      ),
      h(
        Field,
        { label: t("settings.connections.port") },
        h(Input, { value: editor.port, inputMode: "numeric", onChange: (event) => setEditor({ ...editor, port: event.target.value }) })
      ),
      h(
        Field,
        { label: t("settings.connections.user") },
        h(Input, { value: editor.user, onChange: (event) => setEditor({ ...editor, user: event.target.value }) })
      ),
      h(
        Field,
        { label: t("settings.connections.auth") },
        h(
          Select,
          { value: editor.authType, onChange: (event) => setEditor({ ...editor, authType: event.target.value }) },
          h("option", { value: "key" }, t("settings.connections.authKey")),
          h("option", { value: "password" }, t("settings.connections.authPassword")),
          h("option", { value: "agent" }, t("settings.connections.authAgent"))
        )
      ),
      editor.authType === "key" ? h(
        Field,
        { label: t("settings.connections.keyPath"), hint: t("settings.connections.keyPathHint") },
        h(Input, { value: editor.keyPath, placeholder: "/home/node/.ssh/id_ed25519", onChange: (event) => setEditor({ ...editor, keyPath: event.target.value }) })
      ) : h("div"),
      h(
        Field,
        { label: t("settings.connections.secret"), hint: t("settings.connections.secretHint") },
        h(Input, { type: "password", value: editor.secret, placeholder: t("common.optional"), onChange: (event) => setEditor({ ...editor, secret: event.target.value }) })
      )
    ),
    h(
      "div",
      { className: "drw-row", style: { justifyContent: "flex-end" } },
      h(Button, { variant: "ghost", onClick: onCancel }, t("common.cancel")),
      h(Button, { variant: "primary", busy, onClick: () => void onSave() }, t("settings.connections.saveTest"))
    )
  );
}
function GitProviderForm({ editor, setEditor, busy, onSave, onCancel, t }) {
  return h(
    Section,
    {
      title: editor.id ? t("settings.git.formEdit") : t("settings.git.formAdd")
    },
    h(
      "div",
      { className: "drw-grid-2" },
      h(
        Field,
        { label: t("settings.git.name") },
        h(Input, { value: editor.name, placeholder: t("settings.git.namePlaceholder"), onChange: (event) => setEditor({ ...editor, name: event.target.value }) })
      ),
      h(
        Field,
        { label: t("settings.git.kind") },
        h(
          Select,
          {
            value: editor.kind,
            onChange: (event) => {
              const kind = event.target.value;
              const defaults = { github: "github.com", gitlab: "gitlab.com", gitee: "gitee.com" };
              const host = ["", "github.com", "gitlab.com", "gitee.com"].includes(editor.host) ? defaults[kind] ?? editor.host : editor.host;
              setEditor({ ...editor, kind, host });
            }
          },
          h("option", { value: "github" }, t("settings.git.kinds.github")),
          h("option", { value: "gitlab" }, t("settings.git.kinds.gitlab")),
          h("option", { value: "gitee" }, t("settings.git.kinds.gitee")),
          h("option", { value: "custom" }, t("settings.git.kinds.custom"))
        )
      ),
      h(
        Field,
        { label: t("settings.git.host") },
        h(Input, { value: editor.host, placeholder: t("settings.git.hostPlaceholder"), onChange: (event) => setEditor({ ...editor, host: event.target.value }) })
      ),
      h(
        Field,
        { label: t("settings.git.username") },
        h(Input, { value: editor.username, placeholder: t("settings.git.usernamePlaceholder"), onChange: (event) => setEditor({ ...editor, username: event.target.value }) })
      ),
      h(
        Field,
        {
          label: t("settings.git.token"),
          hint: editor.id && editor.hasToken ? t("settings.git.tokenSavedHint") : t("settings.git.tokenHint")
        },
        h(Input, {
          type: "password",
          value: editor.token,
          placeholder: editor.id && editor.hasToken ? t("settings.git.tokenSavedPlaceholder") : t("settings.git.tokenPlaceholder"),
          onChange: (event) => setEditor({ ...editor, token: event.target.value })
        })
      )
    ),
    h(
      "div",
      { className: "drw-row", style: { justifyContent: "flex-end" } },
      h(Button, { variant: "ghost", onClick: onCancel }, t("common.cancel")),
      h(Button, { variant: "primary", busy, onClick: () => void onSave() }, t("settings.git.save"))
    )
  );
}
function SettingsSection({ api, t }) {
  const descriptors = useDescriptors();
  const connections = descriptors.connections ?? [];
  const workspaces = descriptors.workspaces ?? [];
  const gitProviders = descriptors.gitProviders ?? [];
  const [editor, setEditor] = (0, import_react5.useState)(null);
  const [busy, setBusy] = (0, import_react5.useState)(false);
  const [testingId, setTestingId] = (0, import_react5.useState)("");
  const [feedback, setFeedback] = (0, import_react5.useState)({});
  const [notice, setNotice] = (0, import_react5.useState)(null);
  const [confirm, setConfirm] = (0, import_react5.useState)(null);
  const [providerEditor, setProviderEditor] = (0, import_react5.useState)(null);
  const [error, setError] = (0, import_react5.useState)("");
  const reload = (0, import_react5.useCallback)(async () => {
    invalidateDescriptors();
  }, []);
  const showError = (0, import_react5.useCallback)((cause) => {
    setError(cause instanceof Error ? cause.message : String(cause));
  }, []);
  (0, import_react5.useEffect)(() => {
    invalidateDescriptors();
  }, []);
  const test = (0, import_react5.useCallback)(async (connection) => {
    setTestingId(connection.id);
    setError("");
    try {
      const result = await rpc("connection.test", { id: connection.id });
      setFeedback((current) => ({
        ...current,
        [connection.id]: {
          kind: "success",
          text: result.docker ? t("settings.connections.readyDocker", { docker: result.docker }) : t("settings.connections.ready", { latency: result.latencyMs ?? 0 })
        }
      }));
      invalidateDescriptors();
    } catch (cause) {
      setFeedback((current) => ({
        ...current,
        [connection.id]: { kind: "error", text: `${t("settings.connections.failed")}: ${cause instanceof Error ? cause.message : String(cause)}` }
      }));
    } finally {
      setTestingId("");
    }
  }, [t]);
  const save = (0, import_react5.useCallback)(async () => {
    if (!editor) return;
    setBusy(true);
    setError("");
    try {
      const saved = await rpc("connection.save", {
        id: editor.id,
        name: editor.name,
        host: editor.host,
        port: Number(editor.port || 22),
        user: editor.user,
        authType: editor.authType,
        keyPath: editor.keyPath,
        secret: editor.secret || void 0
      });
      setEditor(null);
      setNotice({ tone: "success", text: `${saved.name} \xB7 ${t("settings.connections.saved")}` });
      invalidateDescriptors();
    } catch (cause) {
      showError(cause);
    } finally {
      setBusy(false);
    }
  }, [editor, showError, t]);
  const removeConnection = (0, import_react5.useCallback)((connection) => {
    setConfirm({
      title: t("settings.connections.deleteConfirm", { name: connection.name }),
      message: "",
      action: async () => {
        setBusy(true);
        try {
          await rpc("connection.remove", { id: connection.id });
          setConfirm(null);
          setNotice({ tone: "success", text: connection.name });
          invalidateDescriptors();
        } catch (cause) {
          showError(cause);
        } finally {
          setBusy(false);
        }
      }
    });
  }, [t, showError]);
  const removeWorkspace = (0, import_react5.useCallback)((record, removeContainer) => {
    setConfirm({
      title: t("settings.workspaces.removeConfirm", {
        title: record.title,
        extra: removeContainer ? t("settings.workspaces.removeExtra") : t("settings.workspaces.removeExtraHost")
      }),
      message: "",
      action: async () => {
        setBusy(true);
        try {
          await rpc("workspace.remove", { workspaceId: record.workspaceId, removeContainer });
          setConfirm(null);
          setNotice({ tone: "success", text: record.title });
          invalidateDescriptors();
        } catch (cause) {
          showError(cause);
        } finally {
          setBusy(false);
        }
      }
    });
  }, [t, showError]);
  const saveProvider = (0, import_react5.useCallback)(async () => {
    if (!providerEditor) return;
    setBusy(true);
    setError("");
    try {
      const saved = await rpc("gitProvider.save", {
        id: providerEditor.id,
        name: providerEditor.name,
        kind: providerEditor.kind,
        host: providerEditor.host,
        username: providerEditor.username,
        token: providerEditor.token || void 0
      });
      setProviderEditor(null);
      setNotice({ tone: "success", text: `${saved.name} \xB7 ${t("settings.git.saved")}` });
      invalidateDescriptors();
    } catch (cause) {
      showError(cause);
    } finally {
      setBusy(false);
    }
  }, [providerEditor, showError, t]);
  const removeProvider = (0, import_react5.useCallback)((provider) => {
    setConfirm({
      title: t("settings.git.deleteConfirm", { name: provider.name }),
      message: "",
      action: async () => {
        setBusy(true);
        try {
          await rpc("gitProvider.remove", { id: provider.id });
          setConfirm(null);
          setNotice({ tone: "success", text: provider.name });
          invalidateDescriptors();
        } catch (cause) {
          showError(cause);
        } finally {
          setBusy(false);
        }
      }
    });
  }, [t, showError]);
  const connectionRows = connections.length === 0 ? h(Empty, null, t("settings.connections.empty")) : h("div", null, connections.map((connection) => {
    const state = feedback[connection.id];
    return h(
      "div",
      { key: connection.id, className: "drw-connection" },
      h(
        "div",
        { className: "drw-connection-main" },
        h("div", { className: "drw-connection-title" }, connection.name),
        h("div", { className: "drw-connection-meta" }, `${connection.user}@${connection.host}:${connection.port} \xB7 ${connection.authType}${connection.docker ? ` \xB7 Docker ${connection.docker}` : ""}`),
        connection.fingerprint ? h("div", { className: "drw-code" }, connection.fingerprint) : null,
        testingId === connection.id ? h("div", { className: "drw-connection-status" }, h(Spinner, { label: t("settings.connections.testing") })) : state ? h("div", { className: "drw-connection-status", "data-kind": state.kind }, state.text) : null
      ),
      h(
        "div",
        { className: "drw-connection-actions" },
        h(Button, { size: "sm", disabled: testingId === connection.id, onClick: () => void test(connection) }, t("common.test")),
        h(Button, {
          size: "sm",
          onClick: () => setEditor({
            id: connection.id,
            name: connection.name,
            host: connection.host,
            port: String(connection.port),
            user: connection.user,
            authType: connection.authType,
            keyPath: connection.keyPath ?? "",
            secret: ""
          })
        }, t("common.edit")),
        h(Button, { size: "sm", variant: "danger", onClick: () => removeConnection(connection) }, t("common.delete"))
      )
    );
  }));
  const providerRows = gitProviders.length === 0 ? h(Empty, null, t("settings.git.empty")) : h("div", null, gitProviders.map((provider) => h(
    "div",
    { key: provider.id, className: "drw-connection" },
    h(
      "div",
      { className: "drw-connection-main" },
      h("div", { className: "drw-connection-title" }, provider.name),
      h("div", { className: "drw-connection-meta" }, `${provider.kind} \xB7 ${provider.username}@${provider.host}`),
      h("div", { className: "drw-connection-meta" }, provider.hasToken ? t("settings.git.tokenStored") : t("settings.git.tokenMissing"))
    ),
    h(
      "div",
      { className: "drw-connection-actions" },
      h(Button, {
        size: "sm",
        onClick: () => setProviderEditor({
          id: provider.id,
          name: provider.name,
          kind: provider.kind,
          host: provider.host,
          username: provider.username,
          token: "",
          hasToken: provider.hasToken
        })
      }, t("common.edit")),
      h(Button, { size: "sm", variant: "danger", disabled: busy, onClick: () => removeProvider(provider) }, t("common.delete"))
    )
  )));
  const workspaceRows = workspaces.length === 0 ? h(Empty, null, t("settings.workspaces.empty")) : h("div", null, workspaces.map((record) => h(
    "div",
    { key: record.workspaceId, className: "drw-workspace" },
    h(
      "div",
      { className: "drw-workspace-main" },
      h("div", { className: "drw-workspace-title" }, record.title),
      h("div", { className: "drw-workspace-meta" }, `${record.connection?.user ?? ""}@${record.connection?.host ?? ""} \u2192 ${record.remotePath}`),
      record.docker ? h(
        Fragment,
        null,
        h(
          "div",
          { className: "drw-workspace-meta" },
          `${t("settings.workspaces.container")} `,
          h("span", { className: "drw-code" }, record.docker.containerName)
        ),
        h(
          "div",
          { className: "drw-workspace-meta" },
          `${t("settings.workspaces.containerId")} `,
          h("span", { className: "drw-code" }, record.docker.containerId)
        ),
        h(
          "div",
          { className: "drw-workspace-meta" },
          `${t("settings.workspaces.image")} `,
          h("span", { className: "drw-code" }, record.docker.imageId ?? record.docker.image)
        )
      ) : h("div", { className: "drw-workspace-meta" }, t("settings.workspaces.hostMode"))
    ),
    h(
      "div",
      { className: "drw-workspace-actions" },
      h(Button, { size: "sm", disabled: busy, onClick: () => removeWorkspace(record, false) }, t("settings.workspaces.remove")),
      record.docker ? h(Button, { size: "sm", variant: "danger", disabled: busy, onClick: () => removeWorkspace(record, true) }, t("settings.workspaces.removeContainer")) : null
    )
  )));
  return h(
    "div",
    { className: "drw-settings" },
    h(Styles),
    h(
      "div",
      { className: "drw-settings-head" },
      h("h2", { className: "drw-settings-title" }, t("settings.title")),
      h("p", { className: "drw-settings-description" }, t("settings.description"))
    ),
    error ? h(Callout, { tone: "error" }, error) : null,
    notice ? h(Callout, { tone: notice.tone }, notice.text) : null,
    h(Section, {
      title: t("settings.connections.title"),
      description: t("settings.connections.description"),
      actions: h(Button, {
        variant: "primary",
        onClick: () => setEditor({
          id: void 0,
          name: "",
          host: "",
          port: "22",
          user: "",
          authType: "key",
          keyPath: "",
          secret: ""
        })
      }, `+ ${t("settings.connections.add")}`)
    }, connectionRows),
    editor ? h(ConnectionForm, {
      editor,
      setEditor,
      busy,
      onSave: save,
      onCancel: () => setEditor(null),
      t
    }) : null,
    h(Section, {
      title: t("settings.git.title"),
      description: t("settings.git.description"),
      actions: h(Button, {
        variant: "primary",
        onClick: () => setProviderEditor({ id: void 0, name: "", kind: "github", host: "github.com", username: "", token: "", hasToken: false })
      }, `+ ${t("settings.git.add")}`)
    }, providerRows),
    providerEditor ? h(GitProviderForm, {
      editor: providerEditor,
      setEditor: setProviderEditor,
      busy,
      onSave: saveProvider,
      onCancel: () => setProviderEditor(null),
      t
    }) : null,
    h(ConversionPanel, { descriptors, t }),
    h(Section, {
      title: t("settings.workspaces.title"),
      description: t("settings.workspaces.description")
    }, workspaceRows),
    h(Modal, {
      open: confirm !== null,
      width: "sm",
      title: confirm?.title ?? "",
      closeLabel: t("common.cancel"),
      onClose: () => setConfirm(null),
      footer: h(
        Fragment,
        null,
        h("div"),
        h(
          "div",
          { className: "drw-row" },
          h(Button, { variant: "ghost", onClick: () => setConfirm(null) }, t("common.cancel")),
          h(Button, { variant: "danger", busy, onClick: () => void confirm?.action() }, t("common.remove"))
        )
      )
    }, confirm?.message ? h("div", { className: "drw-note" }, confirm.message) : null)
  );
}

// src/client/SessionBadges.jsx
var import_react6 = require("react");

// ../.build-tools/node_modules/lucide-static/icons/container.svg
var container_default = '<!-- @license lucide-static v1.87.0 - ISC -->\n<svg\n  class="lucide lucide-container"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M22 7.7c0-.6-.4-1.2-.8-1.5l-6.3-3.9a1.72 1.72 0 0 0-1.7 0l-10.3 6c-.5.2-.9.8-.9 1.4v6.6c0 .5.4 1.2.8 1.5l6.3 3.9a1.72 1.72 0 0 0 1.7 0l10.3-6c.5-.3.9-1 .9-1.5Z" />\n  <path d="M10 21.9V14L2.1 9.1" />\n  <path d="m10 14 11.9-6.9" />\n  <path d="M14 19.8v-8.1" />\n  <path d="M18 17.5V9.4" />\n</svg>\n';

// ../.build-tools/node_modules/lucide-static/icons/square-terminal.svg
var square_terminal_default = '<!-- @license lucide-static v1.87.0 - ISC -->\n<svg\n  class="lucide lucide-square-terminal"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m7 11 2-2-2-2" />\n  <path d="M11 13h4" />\n  <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />\n</svg>\n';

// src/client/workspace-icon.js
function cleanSvg(svg) {
  return svg.replace(/<!--[\s\S]*?-->/gu, "").replace(/\sclass="[^"]*"/u, "").replace(/\s+/gu, " ").trim();
}
function workspaceIconMask(kind = "ssh") {
  const svg = cleanSvg(kind === "docker" ? container_default : square_terminal_default);
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

// src/client/SessionBadges.jsx
function SessionChip({ sessionId, sessions, t }) {
  const info = useSessionRemoteInfo(sessions, sessionId);
  if (!info) return null;
  const label = info.docker ? `${info.docker.containerName} \xB7 ${shortContainerId(info.docker.containerId)}` : info.connection?.host ?? info.environment;
  return h(
    Fragment,
    null,
    h(
      "span",
      { className: "drw-chip", title: remoteTooltip(info, t) },
      h(
        "span",
        { className: "drw-chip-icon", "aria-hidden": "true" },
        info.docker ? h(ContainerIcon, { size: 12 }) : h(TerminalIcon, { size: 12 })
      ),
      label
    )
  );
}
function RowBadge({ sessionId, sessions, t }) {
  const info = useSessionRemoteInfo(sessions, sessionId);
  if (!info) return null;
  return h(
    Fragment,
    null,
    h("span", {
      className: "drw-row-icon",
      title: remoteTooltip(info, t),
      "aria-label": t("badge.rowLabel")
    }, info.docker ? h(ContainerIcon, { size: 14 }) : h(TerminalIcon, { size: 14 }))
  );
}
function EnvironmentRow({ sessionId, sessions, t }) {
  const info = useSessionRemoteInfo(sessions, sessionId);
  if (!info) return null;
  return h(
    Fragment,
    null,
    h(
      "div",
      { className: "drw-env-row", title: remoteTooltip(info, t) },
      h("span", { className: "drw-env-icon", "aria-hidden": "true" }, info.docker ? h(ContainerIcon, { size: 15 }) : h(TerminalIcon, { size: 15 })),
      h(
        "span",
        { className: "drw-env-main" },
        h("span", { className: "drw-env-title" }, info.remotePath),
        h("span", { className: "drw-env-meta" }, `${info.connection?.user ?? ""}@${info.connection?.host ?? ""}`),
        info.docker ? h("span", { className: "drw-env-meta" }, `${info.docker.containerName} \xB7 ${info.docker.containerId.slice(0, 12)}`) : null
      )
    )
  );
}
function FilesRemoteChip({ sessionId, sessions, t }) {
  const info = useSessionRemoteInfo(sessions, sessionId);
  const ref = (0, import_react6.useRef)(null);
  const displayPath = info === null ? "" : `${info.connection?.name ?? info.connection?.host ?? "remote"}:${info.remotePath}`;
  (0, import_react6.useEffect)(() => {
    const page = ref.current?.closest("[data-files-page]");
    const path = page?.querySelector(":scope > div > [data-files-path]");
    if (path instanceof HTMLElement && displayPath !== "") {
      path.setAttribute("title", displayPath);
      path.setAttribute("aria-label", displayPath);
    }
  }, [displayPath]);
  if (!info) return null;
  const basename = info.remotePath.split("/").filter(Boolean).at(-1) ?? info.remotePath;
  const css = [
    `[data-files-page]:has([data-files-remote="${sessionId}"]) > div > [data-files-path] { margin-right: auto; min-width: 0; max-width: 64%; }`,
    `[data-files-page]:has([data-files-remote="${sessionId}"]) > div > [data-files-path] > span { display: none; }`,
    `[data-files-page]:has([data-files-remote="${sessionId}"]) > div > [data-files-path]::before { content: ${JSON.stringify(displayPath)}; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding-left: 18px; background: ${workspaceIconMask(info.docker ? "docker" : "ssh")} left center / 14px 14px no-repeat; font-size: 12px; color: var(--dsw-alias-label-primary); }`
  ].join("\n");
  return h(
    Fragment,
    null,
    h("style", null, css),
    h(
      "span",
      {
        ref,
        className: "drw-chip",
        title: remoteTooltip(info, t),
        "data-files-remote": sessionId,
        "aria-label": `ssh ${info.connection?.name ?? basename}`
      },
      h("span", { className: "drw-chip-icon", "aria-hidden": "true" }, info.docker ? h(ContainerIcon, { size: 12 }) : h(TerminalIcon, { size: 12 }))
    )
  );
}

// src/client/WorkspaceDialog.jsx
var import_react7 = require("react");
var LAST_CONNECTION = "dsh.remoteWorkspaces.lastConnection";
function DirectoryList({ entries, onOpen, t }) {
  if (entries.length === 0) return h(Empty, null, t("dialog.emptyDirectory"));
  return h("div", { className: "drw-list" }, entries.map((entry) => h(
    "button",
    {
      key: entry.path,
      type: "button",
      className: "drw-list-item",
      "data-hidden": entry.hidden ? "true" : "false",
      onClick: () => onOpen(entry.path)
    },
    h("span", { className: "drw-list-icon", "aria-hidden": "true" }, h(FolderIcon, { size: 14 })),
    h("span", { className: "drw-grow" }, entry.name)
  )));
}
function Crumbs({ crumbs, onOpen }) {
  return h("div", { className: "drw-crumbs" }, crumbs.map((crumb, index) => h("button", {
    key: crumb.path,
    type: "button",
    className: "drw-crumb",
    onClick: () => onOpen(crumb.path)
  }, (index === 0 ? "" : "/") + crumb.name)));
}
function WorkspaceDialog({ open, busy, onPicked, onCancel, api, t }) {
  const [tab, setTab] = (0, import_react7.useState)("local");
  const [error, setError] = (0, import_react7.useState)("");
  const [local, setLocal] = (0, import_react7.useState)({ listing: null, path: "", loading: false });
  const [remote, setRemote] = (0, import_react7.useState)({ listing: null, path: "", loading: false });
  const [connections, setConnections] = (0, import_react7.useState)([]);
  const [images, setImages] = (0, import_react7.useState)([]);
  const [connectionId, setConnectionId] = (0, import_react7.useState)("");
  const [dockerEnabled, setDockerEnabled] = (0, import_react7.useState)(false);
  const [imageId, setImageId] = (0, import_react7.useState)("python-3.14");
  const [customImage, setCustomImage] = (0, import_react7.useState)("");
  const [containerName, setContainerName] = (0, import_react7.useState)("");
  const [installTools, setInstallTools] = (0, import_react7.useState)(true);
  const [newFolder, setNewFolder] = (0, import_react7.useState)({ open: false, name: "" });
  const [phase, setPhase] = (0, import_react7.useState)({ label: "", startedAt: 0 });
  const [seconds, setSeconds] = (0, import_react7.useState)(0);
  const selectedImage = (0, import_react7.useMemo)(() => images.find((image) => image.id === imageId), [images, imageId]);
  const effectiveImage = imageId === "custom" ? customImage.trim() : selectedImage?.image ?? "";
  const locked = Boolean(busy) || phase.label !== "";
  const loadLocal = (0, import_react7.useCallback)(async (path) => {
    setLocal((current) => ({ ...current, loading: true }));
    setError("");
    try {
      const listing = await api.uiWorkspace.listDirectory(path || void 0);
      setLocal({ listing, path: listing.path, loading: false });
    } catch (cause) {
      setLocal((current) => ({ ...current, loading: false }));
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }, [api]);
  const loadRemote = (0, import_react7.useCallback)(async (id, path) => {
    if (!id) return;
    setRemote((current) => ({ ...current, loading: true }));
    setError("");
    try {
      const listing = await rpc("browse", { connectionId: id, path: path || void 0 });
      setRemote({ listing, path: listing.path, loading: false });
    } catch (cause) {
      setRemote((current) => ({ ...current, loading: false }));
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }, []);
  const selectConnection = (0, import_react7.useCallback)((id) => {
    setConnectionId(id);
    try {
      window.localStorage.setItem(LAST_CONNECTION, id);
    } catch {
    }
    setRemote({ listing: null, path: "", loading: false });
    if (id) void loadRemote(id);
  }, [loadRemote]);
  (0, import_react7.useEffect)(() => {
    if (!open) return;
    setError("");
    setTab("local");
    setPhase({ label: "", startedAt: 0 });
    setSeconds(0);
    setNewFolder({ open: false, name: "" });
    setLocal({ listing: null, path: "", loading: true });
    setRemote({ listing: null, path: "", loading: false });
    void loadLocal(void 0);
    void (async () => {
      try {
        const descriptors = await rpc("descriptors");
        setConnections(descriptors.connections ?? []);
        setImages(descriptors.images ?? []);
        let next = "";
        try {
          next = window.localStorage.getItem(LAST_CONNECTION) ?? "";
        } catch {
        }
        if (!descriptors.connections?.some((connection) => connection.id === next)) next = descriptors.connections?.[0]?.id ?? "";
        setConnectionId(next);
        if (next) await loadRemote(next);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : String(cause));
      }
    })();
  }, [open, loadLocal, loadRemote]);
  (0, import_react7.useEffect)(() => {
    if (phase.label === "") return void 0;
    const started = phase.startedAt;
    const timer = window.setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1e3)), 500);
    return () => window.clearInterval(timer);
  }, [phase]);
  const close = (0, import_react7.useCallback)(() => {
    if (locked) return;
    onCancel();
  }, [locked, onCancel]);
  const chooseLocal = (0, import_react7.useCallback)(() => {
    const target = (local.path || local.listing?.path || "").trim();
    if (target) onPicked(target);
  }, [local, onPicked]);
  const createRemote = (0, import_react7.useCallback)(async () => {
    if (!connectionId) {
      setError(t("error.noConnection"));
      return;
    }
    const target = remote.path.trim();
    if (!target.startsWith("/")) {
      setError(t("error.remotePath"));
      return;
    }
    if (dockerEnabled && effectiveImage === "") {
      setError(t("error.imageRequired"));
      return;
    }
    setError("");
    setPhase({ label: dockerEnabled ? t("dialog.creatingDocker") : t("dialog.creating"), startedAt: Date.now() });
    try {
      const created = await rpc("workspace.create", {
        connectionId,
        remotePath: target,
        createFolder: true,
        docker: dockerEnabled ? {
          enabled: true,
          image: effectiveImage,
          containerName: containerName.trim() || void 0,
          installTools,
          language: selectedImage?.language
        } : { enabled: false }
      });
      setPhase({ label: "", startedAt: 0 });
      onPicked(created.path ?? created.remotePath);
    } catch (cause) {
      setPhase({ label: "", startedAt: 0 });
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }, [connectionId, remote, dockerEnabled, effectiveImage, containerName, installTools, selectedImage, onPicked, t]);
  const makeFolder = (0, import_react7.useCallback)(async () => {
    const name = newFolder.name.trim();
    if (name === "") return;
    setError("");
    try {
      if (tab === "local") {
        const created = await api.uiWorkspace.createDirectory(local.path || local.listing?.path || "", name);
        setNewFolder({ open: false, name: "" });
        await loadLocal(created);
      } else {
        const created = await rpc("mkdir", { connectionId, parent: remote.path, name });
        setNewFolder({ open: false, name: "" });
        await loadRemote(connectionId, created);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }, [newFolder, tab, local, remote, connectionId, api, loadLocal, loadRemote]);
  if (!open) return null;
  const active = tab === "local" ? local : remote;
  const folderRow = newFolder.open ? h(
    "div",
    { className: "drw-row" },
    h(Input, {
      autoFocus: true,
      value: newFolder.name,
      placeholder: t("dialog.folderName"),
      onChange: (event) => setNewFolder({ open: true, name: event.target.value }),
      onKeyDown: (event) => {
        if (event.key === "Enter") void makeFolder();
      }
    }),
    h(Button, { variant: "primary", size: "sm", onClick: () => void makeFolder() }, t("common.create")),
    h(Button, { variant: "ghost", size: "sm", onClick: () => setNewFolder({ open: false, name: "" }) }, t("common.cancel"))
  ) : null;
  const footer = h(
    Fragment,
    null,
    h(
      "div",
      { className: "drw-note" },
      phase.label !== "" ? h(Spinner, { label: `${phase.label} \xB7 ${t("dialog.elapsed", { seconds })}` }) : active.path || ""
    ),
    h(
      "div",
      { className: "drw-row" },
      h(Button, { variant: "ghost", disabled: locked, onClick: close }, t("common.cancel")),
      tab === "local" ? h(Button, { variant: "primary", disabled: locked || local.loading || local.listing === null, onClick: chooseLocal }, t("dialog.choose")) : h(Button, {
        variant: "primary",
        busy: locked,
        disabled: locked || remote.loading || connectionId === "" || remote.path.trim() === "",
        onClick: () => void createRemote()
      }, dockerEnabled ? t("dialog.createDocker") : t("dialog.create"))
    )
  );
  const remoteSection = connections.length === 0 ? h(Callout, { tone: "info" }, t("dialog.remote.emptyConnections")) : h(
    "div",
    { className: "drw-row" },
    h(
      Field,
      { label: t("dialog.remote.connection"), className: "drw-grow" },
      h(Select, {
        value: connectionId,
        onChange: (event) => selectConnection(event.target.value)
      }, connections.map((connection) => h(
        "option",
        { key: connection.id, value: connection.id },
        `${connection.name} \u2014 ${connection.user}@${connection.host}:${connection.port}`
      )))
    ),
    h(
      "div",
      { className: "drw-field", style: { justifyContent: "flex-end" } },
      h("span", { className: "drw-field-hint" }, t("dialog.remote.manageHint"))
    )
  );
  return h(
    Modal,
    {
      open,
      width: "lg",
      title: t("dialog.title"),
      description: t("dialog.description"),
      closeLabel: t("common.close"),
      onClose: close,
      footer
    },
    h(
      "div",
      { className: "drw-tabs", role: "tablist" },
      h("button", { type: "button", role: "tab", className: "drw-tab", "aria-selected": tab === "local", onClick: () => setTab("local") }, t("dialog.tab.local")),
      h("button", { type: "button", role: "tab", className: "drw-tab", "aria-selected": tab === "remote", onClick: () => {
        setTab("remote");
        if (connectionId && remote.listing === null) void loadRemote(connectionId);
      } }, t("dialog.tab.remote"))
    ),
    h(
      "div",
      { className: "drw-dialog-body" },
      tab === "local" ? h(
        Fragment,
        null,
        h(
          "div",
          { className: "drw-row" },
          h(Input, {
            value: local.path,
            placeholder: "/workspace",
            onChange: (event) => setLocal((current) => ({ ...current, path: event.target.value })),
            onKeyDown: (event) => {
              if (event.key === "Enter") void loadLocal(local.path);
            }
          }),
          h(Button, { onClick: () => void loadLocal(local.path) }, t("dialog.go")),
          h(Button, { onClick: () => setNewFolder({ open: true, name: "" }) }, t("dialog.newFolder"))
        ),
        folderRow,
        local.listing ? h(Crumbs, { crumbs: local.listing.crumbs, onOpen: (path) => void loadLocal(path) }) : null,
        local.loading ? h("div", { className: "drw-note" }, h(Spinner, { label: t("common.loading") })) : null,
        local.listing ? h(DirectoryList, { entries: local.listing.entries, onOpen: (path) => void loadLocal(path), t }) : null,
        h("div", { className: "drw-note" }, t("dialog.local.note"))
      ) : h(
        Fragment,
        null,
        remoteSection,
        h(
          "div",
          { className: "drw-row" },
          h(Input, {
            value: remote.path,
            placeholder: "/home/user/project",
            onChange: (event) => setRemote((current) => ({ ...current, path: event.target.value })),
            onKeyDown: (event) => {
              if (event.key === "Enter") void loadRemote(connectionId, remote.path);
            }
          }),
          h(Button, { disabled: !connectionId, onClick: () => void loadRemote(connectionId, remote.path) }, t("dialog.go")),
          h(Button, { disabled: !connectionId, onClick: () => setNewFolder({ open: true, name: "" }) }, t("dialog.newFolder"))
        ),
        folderRow,
        remote.listing ? h(Crumbs, { crumbs: remote.listing.crumbs, onOpen: (path) => void loadRemote(connectionId, path) }) : null,
        remote.loading ? h("div", { className: "drw-note" }, h(Spinner, { label: t("common.loading") })) : null,
        remote.listing ? h(DirectoryList, { entries: remote.listing.entries, onOpen: (path) => void loadRemote(connectionId, path), t }) : null,
        h(
          Section,
          { title: t("dialog.docker.sectionTitle") },
          h(Checkbox, {
            label: t("dialog.docker.enable"),
            checked: dockerEnabled,
            onChange: (event) => setDockerEnabled(event.target.checked)
          }),
          dockerEnabled ? h(
            Fragment,
            null,
            h(
              "div",
              { className: "drw-grid-2" },
              h(
                Field,
                { label: t("dialog.docker.image") },
                h(
                  Select,
                  { value: imageId, onChange: (event) => setImageId(event.target.value) },
                  images.map((image) => h("option", { key: image.id, value: image.id }, `${image.label} \u2014 ${image.image}`)),
                  h("option", { value: "custom" }, t("dialog.docker.customImage"))
                )
              ),
              imageId === "custom" ? h(
                Field,
                { label: t("dialog.docker.customImage") },
                h(Input, { value: customImage, placeholder: "python:3.14-bookworm", onChange: (event) => setCustomImage(event.target.value) })
              ) : h(
                Field,
                { label: t("dialog.docker.containerName") },
                h(Input, { value: containerName, placeholder: "dsh-<hash>", onChange: (event) => setContainerName(event.target.value) })
              )
            ),
            selectedImage?.description ? h("div", { className: "drw-note" }, selectedImage.description) : null,
            h(Checkbox, {
              label: t("dialog.docker.installTools"),
              checked: installTools,
              onChange: (event) => setInstallTools(event.target.checked)
            }),
            selectedImage?.language === "python" ? h("div", { className: "drw-note" }, t("dialog.docker.pythonNote")) : null,
            h("div", { className: "drw-note" }, t("dialog.docker.note"))
          ) : null
        ),
        h("div", { className: "drw-note" }, t("dialog.remote.note"))
      ),
      error ? h(Callout, { tone: "error" }, error) : null
    )
  );
}

// src/client/badges.css
var badges_default = '.drw-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  max-width: 100%;\n  height: 20px;\n  padding: 0 8px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 999px;\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11px;\n  line-height: 18px;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.drw-chip strong { color: var(--dsw-alias-label-primary); font-weight: 600; }\n.drw-chip-icon { font-size: 11px; line-height: 1; }\n.drw-row-icon { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; font-size: 11px; line-height: 1; }\n.drw-env-row { display: flex; align-items: flex-start; gap: 8px; padding: 5px 0; color: var(--dsw-alias-label-primary); }\n.drw-env-icon { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; margin-top: 1px; color: var(--dsw-alias-label-secondary); }\n.drw-env-main { display: flex; flex-direction: column; gap: 1px; min-width: 0; }\n.drw-env-title { font-size: 13px; }\n.drw-env-meta { color: var(--dsw-alias-label-tertiary); font-size: 11px; word-break: break-all; }\n\n[class*="hoverContent"][data-drw-hover-label]::before {\n  content: attr(data-drw-hover-label);\n  display: inline-flex;\n  align-items: center;\n  width: max-content;\n  margin-bottom: 7px;\n  padding: 1px 8px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 999px;\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-secondary);\n  font-size: 10px;\n  line-height: 16px;\n  font-weight: 600;\n  letter-spacing: 0.01em;\n}\n[class*="hoverContent"][data-drw-hover="remote"]::before {\n  border-color: #4f8cff55;\n  background: #4f8cff18;\n  color: #4f8cff;\n}\n[class*="hoverContent"][data-drw-hover="local"]::before {\n  border-color: var(--dsw-alias-border-l2);\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-tertiary);\n}\n';

// src/client/WorkspaceIconStyle.jsx
function WorkspaceIconStyle() {
  const descriptors = useDescriptors();
  const rules = (descriptors.workspaces ?? []).map((record) => {
    const mask = workspaceIconMask(record.docker ? "docker" : "ssh");
    const color = record.docker ? "#4f8cff" : "#35c46a";
    return `[data-row-key="workspace:${record.workspaceId}"] > span:first-child{background-color:${color};-webkit-mask:${mask} center / 16px 16px no-repeat;mask:${mask} center / 16px 16px no-repeat}[data-row-key="workspace:${record.workspaceId}"] > span:first-child > svg{display:none}`;
  }).join("\n");
  return h("style", { "data-dsh-remote-workspace-icons": "true" }, `${badges_default}
${rules}`);
}

// src/client/WorkspaceHoverBadge.jsx
var import_react8 = require("react");
function WorkspaceHoverBadge({ t }) {
  const descriptors = useDescriptors();
  (0, import_react8.useEffect)(() => {
    const workspaces = descriptors.workspaces ?? [];
    let scheduled = false;
    const apply = () => {
      for (const content of document.querySelectorAll('[class*="hoverContent"]')) {
        const path = content.querySelector('[class*="hoverPath"]')?.textContent?.trim();
        if (!path) continue;
        const record = workspaces.filter((workspace) => path === workspace.remotePath || path.startsWith(`${workspace.remotePath}/`)).sort((left, right) => right.remotePath.length - left.remotePath.length)[0];
        const remote = record !== void 0;
        const docker = remote && record.docker !== null && record.docker !== void 0;
        const label = remote ? t(docker ? "hover.remoteDocker" : "hover.remoteSsh") : t("hover.local");
        if (content.getAttribute("data-drw-hover-label") !== label) {
          content.setAttribute("data-drw-hover", remote ? "remote" : "local");
          content.setAttribute("data-drw-hover-label", label);
          if (docker) content.setAttribute("data-drw-docker", "true");
          else content.removeAttribute("data-drw-docker");
        }
      }
    };
    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      queueMicrotask(() => {
        scheduled = false;
        apply();
      });
    };
    apply();
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("mouseover", schedule, true);
    return () => {
      observer.disconnect();
      document.removeEventListener("mouseover", schedule, true);
    };
  }, [descriptors, t]);
  return null;
}

// src/client/GitComponents.jsx
var import_react9 = require("react");
function workspacePath(sessions, sessionId) {
  const info = sessionWorkingDirectory(sessions, sessionId);
  return typeof info === "string" && info.length > 0 ? info : void 0;
}
function decodeSegment(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
function parseFileAddress(address) {
  if (typeof address !== "string" || !address.startsWith("dsh-resource://file/")) return null;
  const body = address.slice("dsh-resource://file/".length).split(/[?#]/u, 1)[0];
  const segments = body.split("/").map(decodeSegment);
  const kind = segments.shift();
  if (kind === "absolute") {
    const unc = segments[0] === "";
    if (unc) segments.shift();
    return { absolute: true, path: `${unc ? "//" : "/"}${segments.join("/")}` };
  }
  if (kind === "session") {
    const sessionId = segments.shift();
    return sessionId && segments.length > 0 ? { sessionId, relative: segments.join("/") } : null;
  }
  return null;
}
function useGitInfo(path) {
  const [info, setInfo] = (0, import_react9.useState)(null);
  const [error, setError] = (0, import_react9.useState)("");
  const load = (0, import_react9.useCallback)(async () => {
    if (path === void 0) return;
    try {
      setError("");
      setInfo(await rpc("git.info", { path }));
    } catch (cause) {
      setInfo(null);
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }, [path]);
  (0, import_react9.useEffect)(() => {
    void load();
    const listener = () => {
      void load();
    };
    window.addEventListener("dsh-remote-git-changed", listener);
    return () => window.removeEventListener("dsh-remote-git-changed", listener);
  }, [load]);
  return { info, error, reload: load };
}
function branchLabel(branch) {
  return branch.current ? "\u25CF" : branch.name.startsWith("origin/") ? "\u2197" : "\u25CB";
}
function BranchSwitcher({ sessionId, sessions, t, openEditor }) {
  const path = workspacePath(sessions, sessionId);
  const { info, error, reload } = useGitInfo(path);
  const [open, setOpen] = (0, import_react9.useState)(false);
  const [query, setQuery] = (0, import_react9.useState)("");
  const [busy, setBusy] = (0, import_react9.useState)(false);
  const [creating, setCreating] = (0, import_react9.useState)(false);
  const [name, setName] = (0, import_react9.useState)("");
  const rootRef = (0, import_react9.useRef)(null);
  (0, import_react9.useEffect)(() => {
    if (!open) return;
    const close = (event) => {
      if (rootRef.current !== null && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const escape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  if (path === void 0 || info !== null && info.repo !== true) return null;
  const branches = (info?.branches ?? []).filter((branch) => query === "" || branch.name.toLowerCase().includes(query.toLowerCase()));
  const change = async (branch) => {
    if (busy || branch.current) return;
    setBusy(true);
    try {
      await rpc("git.switch", { path, branch: branch.name });
      setOpen(false);
      await reload();
      window.dispatchEvent(new CustomEvent("dsh-remote-git-changed"));
    } catch (cause) {
      window.alert(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };
  const create = async () => {
    if (busy || name.trim() === "") return;
    setBusy(true);
    try {
      await rpc("git.createBranch", { path, name: name.trim(), checkout: true });
      setName("");
      setCreating(false);
      setOpen(false);
      await reload();
      window.dispatchEvent(new CustomEvent("dsh-remote-git-changed"));
    } catch (cause) {
      window.alert(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };
  return h(
    "div",
    { className: "drw-branch-root", ref: rootRef },
    h(
      "button",
      {
        type: "button",
        className: "drw-branch-pill",
        title: error || t("git.currentBranch"),
        onClick: () => setOpen((value) => !value)
      },
      h("span", { className: "drw-branch-icon", "aria-hidden": "true" }, "\u2442"),
      h("span", { className: "drw-branch-name" }, info?.branch || "\u2026"),
      h("span", { className: "drw-branch-meta" }, info?.status ? `${info.status.split("\n").length} changes` : "clean")
    ),
    open ? h(
      "div",
      { className: "drw-branch-pop" },
      h(
        "div",
        { className: "drw-branch-pop-head" },
        h("input", { className: "drw-input", placeholder: t("git.searchBranches"), value: query, onChange: (event) => setQuery(event.target.value) }),
        h("button", { type: "button", className: "drw-mini-btn", onClick: () => setCreating((value) => !value), title: t("git.newBranch") }, "+")
      ),
      creating ? h(
        "div",
        { className: "drw-branch-create" },
        h("input", { className: "drw-input", autoFocus: true, placeholder: t("git.branchName"), value: name, onChange: (event) => setName(event.target.value), onKeyDown: (event) => {
          if (event.key === "Enter") void create();
        } }),
        h("button", { type: "button", className: "drw-mini-btn", disabled: busy, onClick: () => void create() }, t("git.create"))
      ) : null,
      h("div", { className: "drw-branch-list" }, branches.length === 0 ? h("div", { className: "drw-empty-line" }, t("git.noBranches")) : branches.map((branch) => h(
        "button",
        {
          type: "button",
          key: branch.name,
          className: `drw-branch-row${branch.current ? " is-current" : ""}`,
          disabled: busy,
          onClick: () => void change(branch)
        },
        h("span", { className: "drw-branch-mark" }, branchLabel(branch)),
        h("span", { className: "drw-branch-row-name" }, branch.name),
        branch.track ? h("span", { className: "drw-branch-track" }, branch.track) : null
      ))),
      h(
        "div",
        { className: "drw-branch-pop-foot" },
        h("button", { type: "button", className: "drw-link-btn", onClick: () => {
          setOpen(false);
          openEditor({ view: "graph" });
        } }, t("git.graph"))
      )
    ) : null
  );
}
function fileIcon(type) {
  return type === "directory" ? "\u25B8" : "\xB7";
}
function RemoteEditPanel({ sessionId, sessions, t, useTabInfo }) {
  const path = workspacePath(sessions, sessionId);
  const navigation = (() => {
    try {
      return useTabInfo?.()?.tab?.navigation;
    } catch {
      return void 0;
    }
  })();
  const params = navigation?.params ?? {};
  const decoded = parseFileAddress(navigation?.address);
  const relativeRoot = workspacePath(sessions, decoded?.sessionId);
  const relative = decoded?.relative?.replace(/^\/+/, "");
  const normalizedRoot = typeof relativeRoot === "string" ? relativeRoot.replace(/^\/+|\/+$/gu, "") : "";
  const relativeIsAbsolute = relative !== void 0 && (relative === normalizedRoot || relative.startsWith(`${normalizedRoot}/`));
  const openPath = typeof params.openPath === "string" ? params.openPath : decoded?.absolute ? decoded.path : relative !== void 0 ? relativeIsAbsolute ? `/${relative}` : `${relativeRoot?.replace(/\/+$/u, "") ?? path}/${relative}` : void 0;
  const [view, setView] = (0, import_react9.useState)(params.view === "graph" ? "graph" : "files");
  const [dir, setDir] = (0, import_react9.useState)(path);
  const [entries, setEntries] = (0, import_react9.useState)([]);
  const [file, setFile] = (0, import_react9.useState)(null);
  const [text, setText] = (0, import_react9.useState)("");
  const [dirty, setDirty] = (0, import_react9.useState)(false);
  const [busy, setBusy] = (0, import_react9.useState)(false);
  const [error, setError] = (0, import_react9.useState)("");
  const { info, reload } = useGitInfo(path);
  const loadDir = (0, import_react9.useCallback)(async (target) => {
    if (typeof target !== "string") return;
    setBusy(true);
    setError("");
    try {
      const list = await rpc("workspace.listDir", { path: target });
      setEntries([...list].sort((a, b) => a.type === b.type ? a.name.localeCompare(b.name) : a.type === "directory" ? -1 : 1));
      setDir(target);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  }, []);
  (0, import_react9.useEffect)(() => {
    if (path !== void 0) void loadDir(path);
  }, [path, loadDir]);
  (0, import_react9.useEffect)(() => {
    if (typeof openPath === "string") void openFile(openPath);
  }, [openPath]);
  const openFile = async (target) => {
    setBusy(true);
    setError("");
    try {
      const value = await rpc("workspace.readFile", { path: target });
      setFile(value);
      setText(value.text);
      setDirty(false);
      setView("files");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };
  const save = (0, import_react9.useCallback)(async () => {
    if (file === null || !dirty) return;
    setBusy(true);
    setError("");
    try {
      await rpc("workspace.writeFile", { path: file.path, text, version: file.version });
      const value = await rpc("workspace.readFile", { path: file.path });
      setFile(value);
      setDirty(false);
      window.dispatchEvent(new CustomEvent("dsh-remote-git-changed"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  }, [file, text, dirty]);
  (0, import_react9.useEffect)(() => {
    const listener = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        void save();
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, [save]);
  if (path === void 0) return h("div", { className: "drw-edit-empty" }, t("edit.noWorkspace"));
  const rel = dir !== void 0 && path !== void 0 && dir.startsWith(path) ? dir.slice(path.length).replace(/^\//u, "") : "";
  return h(
    "div",
    { className: "drw-edit-panel" },
    h(
      "div",
      { className: "drw-edit-toolbar" },
      h("button", { type: "button", className: `drw-edit-tab${view === "files" ? " is-active" : ""}`, onClick: () => setView("files") }, t("edit.files")),
      h("button", { type: "button", className: `drw-edit-tab${view === "graph" ? " is-active" : ""}`, onClick: () => {
        setView("graph");
        void reload();
      } }, t("edit.graph")),
      h("span", { className: "drw-edit-spacer" }),
      dirty ? h("span", { className: "drw-edit-dirty" }, t("edit.unsaved")) : null,
      h("button", { type: "button", className: "drw-mini-btn", disabled: busy || !dirty, onClick: () => void save() }, t("edit.save")),
      h("button", { type: "button", className: "drw-mini-btn", onClick: () => {
        void loadDir(dir);
        void reload();
      } }, "\u21BB")
    ),
    error ? h("div", { className: "drw-edit-error" }, error) : null,
    view === "graph" ? h(
      "div",
      { className: "drw-graph-view" },
      h(
        "div",
        { className: "drw-graph-side" },
        h("div", { className: "drw-graph-title" }, `${t("edit.branch")} \xB7 ${info?.branch ?? "\u2026"}`),
        (info?.branches ?? []).map((branch) => h(
          "div",
          { key: branch.name, className: `drw-graph-branch${branch.current ? " is-current" : ""}` },
          h("span", null, branchLabel(branch)),
          h("span", { title: branch.name }, branch.name),
          branch.track ? h("span", { className: "drw-graph-track" }, branch.track) : null
        ))
      ),
      h("pre", { className: "drw-graph-log" }, info?.graph || (info?.repo === false ? info.error : t("edit.noGraph")))
    ) : h(
      "div",
      { className: "drw-edit-body" },
      h(
        "div",
        { className: "drw-file-tree" },
        h("div", { className: "drw-file-tree-path", title: dir }, `${rel || "."}`),
        dir !== path ? h("button", { type: "button", className: "drw-file-row", onClick: () => {
          const parent = dir.slice(0, dir.lastIndexOf("/"));
          void loadDir(parent.length < (path?.length ?? 0) ? path : parent);
        } }, "..") : null,
        entries.map((entry) => h("button", {
          type: "button",
          key: entry.path,
          className: `drw-file-row${file?.path === entry.path ? " is-current" : ""}`,
          onClick: () => entry.type === "directory" ? void loadDir(entry.path) : void openFile(entry.path)
        }, h("span", { className: "drw-file-glyph" }, fileIcon(entry.type)), entry.name))
      ),
      h(
        "div",
        { className: "drw-editor-pane" },
        file === null ? h("div", { className: "drw-edit-empty" }, t("edit.pickFile")) : h(
          Fragment,
          null,
          h("div", { className: "drw-editor-path", title: file.path }, file.path),
          h("textarea", {
            className: "drw-editor-text",
            spellCheck: false,
            value: text,
            onChange: (event) => {
              setText(event.target.value);
              setDirty(true);
            }
          })
        )
      )
    )
  );
}

// src/client/plugin.js
function createPlugin() {
  return {
    inject: ["slots", "locale", "uiWorkspace", "workspaces", "sessions"],
    apply(ctx) {
      const t = installLocale(ctx);
      const api = {
        uiWorkspace: ctx.uiWorkspace,
        workspaces: ctx.workspaces,
        sessions: ctx.sessions
      };
      const getService = (name) => {
        try {
          return ctx.get?.(name);
        } catch {
          return void 0;
        }
      };
      const sidebar = getService("sidebarRight");
      const tabs = getService("sidebarRightTabs");
      const openEditor = (params) => {
        try {
          sidebar?.openTab?.("remote-edit", { params: params ?? {} });
        } catch {
        }
      };
      if (tabs !== void 0 && typeof tabs.register === "function") {
        ctx.effect(() => {
          try {
            return tabs.register({
              id: "dsh-remote-workspaces-edit",
              kind: "remote-edit",
              patterns: ["dsh-resource://file/**"],
              priority: "extension",
              canOpen: (address) => {
                const name = String(address).split("/").at(-1) ?? "";
                return name === "" || !name.includes(".") || /\.(?:txt|md|markdown|json|jsonc|ya?ml|toml|ini|cfg|conf|env|py|pyi|ts|tsx|js|jsx|mjs|cjs|go|rs|java|kt|kts|c|h|cc|cpp|hpp|cs|php|rb|sh|bash|zsh|fish|sql|html|htm|css|scss|less|vue|svelte|lua|xml|gradle|properties|gitignore|dockerfile)$/iu.test(name);
              },
              title: (address) => {
                const name = String(address).split("/").at(-1) ?? "";
                try {
                  return decodeURIComponent(name) || t("edit.title");
                } catch {
                  return name || t("edit.title");
                }
              }
            });
          } catch {
            return () => {
            };
          }
        }, "remote-workspaces: editor tab type");
      }
      try {
        ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register({
          name: "sidebar.right.pane.tab",
          key: "dsh-remote-workspaces-edit",
          locale: "remote-workspaces"
        }, (props) => h(RemoteEditPanel, { ...props, sessions: api.sessions, t })));
      } catch {
      }
      const dialog = (props) => h(WorkspaceDialog, { ...props, api, t });
      for (const name of [
        "conversation.hero.workspace.directoryFlow",
        "sidebar.workspaces.directoryFlow",
        "workspace.picker.directoryFlow"
      ]) {
        ctx.slots.inject(name, () => ctx.slots.register({ name, id: "dsh-remote-workspaces" }, dialog));
      }
      ctx.slots.inject("settings.section", () => ctx.slots.register({
        name: "settings.section",
        id: "remote-workspaces",
        order: 120,
        label: () => t("settings.title")
      }, (props) => h(SettingsSection, { ...props, api, t })));
      ctx.slots.inject("conversation.session.header.actions", () => ctx.slots.register({
        name: "conversation.session.header.actions",
        id: "remote-workspaces-chip",
        order: 40
      }, (props) => h(SessionChip, { ...props, sessions: api.sessions, t })));
      ctx.slots.inject("conversation.composer.dock", () => ctx.slots.register({
        name: "conversation.composer.dock",
        id: "remote-workspaces-branch-switcher",
        order: 20
      }, (props) => h(BranchSwitcher, { ...props, sessions: api.sessions, t, openEditor })));
      ctx.slots.inject("sidebar.session.row.trailing", () => ctx.slots.register({
        name: "sidebar.session.row.trailing",
        id: "remote-workspaces-row-badge",
        order: 40
      }, (props) => h(RowBadge, { ...props, sessions: api.sessions, t })));
      ctx.slots.inject("conversation.session.panel.environment.row", () => ctx.slots.register({
        name: "conversation.session.panel.environment.row",
        id: "remote-workspaces-environment",
        order: 10
      }, (props) => h(EnvironmentRow, { ...props, sessions: api.sessions, t })));
      ctx.slots.inject("sidebar.right.tab.files.actions", () => ctx.slots.register({
        name: "sidebar.right.tab.files.actions",
        id: "remote-workspaces-files-chip",
        order: 10
      }, (props) => h(FilesRemoteChip, { ...props, sessions: api.sessions, t })));
      ctx.slots.inject("shell.overlay", () => ctx.slots.register({
        name: "shell.overlay",
        id: "remote-workspaces-icon-style",
        order: 0
      }, WorkspaceIconStyle));
      ctx.slots.inject("shell.overlay", () => ctx.slots.register({
        name: "shell.overlay",
        id: "remote-workspaces-hover-badge",
        order: 1
      }, (props) => h(WorkspaceHoverBadge, { ...props, t })));
    }
  };
}

    })(module, module.exports, require);
    const ns = module.exports;
    const entry = typeof ns.createPlugin === 'function'
      ? ns.createPlugin
      : (ns.default && typeof ns.default.createPlugin === 'function' ? ns.default.createPlugin : ns.default);
    const plugin = typeof entry === 'function' ? entry() : entry;
    if (!plugin || typeof plugin.apply !== 'function') throw new Error('dsh-remote-workspaces client bundle did not export a plugin');
    return plugin;
  },
});
