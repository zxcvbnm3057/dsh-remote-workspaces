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

// src/client/core/jsx.js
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
    "settings.convert.title": "\u79FB\u52A8\u5DE5\u4F5C\u533A",
    "settings.convert.description": "\u5728\u672C\u673A\u4E0E\u8FDC\u7A0B\u4E4B\u95F4\u79FB\u52A8\u5DE5\u4F5C\u533A\uFF1B\u9ED8\u8BA4\u79FB\u52A8\uFF0C\u52FE\u9009\u590D\u5236\u53EF\u4FDD\u7559\u6E90\u3002",
    "settings.convert.source": "\u6E90\u5DE5\u4F5C\u533A",
    "settings.convert.chooseSource": "\u9009\u62E9\u8981\u79FB\u52A8\u6216\u590D\u5236\u7684\u5DE5\u4F5C\u533A",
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
    "settings.convert.filesOnly": "\u79FB\u52A8/\u590D\u5236\u53EA\u628A\u6587\u4EF6\u590D\u5236\u5230\u672C\u5730\u5E76\u767B\u8BB0\u672C\u5730\u5DE5\u4F5C\u533A\uFF1B\u4E0D\u4F1A\u521B\u5EFA Docker\uFF0C\u4E5F\u4E0D\u4F1A\u4FDD\u7559\u8FDC\u7A0B\u5BB9\u5668\u7684\u8FD0\u884C\u914D\u7F6E\u3002",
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
    "settings.convert.runRemote": "\u5F00\u59CB\u8F6C\u6362\u5230\u8FDC\u7A0B",
    "edit.workspaceFiles": "\u5DE5\u4F5C\u533A\u6587\u4EF6",
    "edit.workspaceFilesGuide": "\u5DE6\u4FA7\u6587\u4EF6\u6811\uFF0C\u53F3\u4FA7 Monaco \u7F16\u8F91\u5668",
    "edit.noFile": "\u6CA1\u6709\u6253\u5F00\u7684\u6587\u4EF6",
    "edit.loadingFiles": "\u52A0\u8F7D\u6587\u4EF6\u2026",
    "edit.previewFailed": "\u65E0\u6CD5\u9884\u89C8\u6B64\u6587\u4EF6",
    "edit.download": "\u4E0B\u8F7D\u6587\u4EF6",
    "edit.binaryFile": "\u4E8C\u8FDB\u5236\u6587\u4EF6",
    "git.graphGuide": "\u67E5\u770B\u5B8C\u6574\u63D0\u4EA4\u56FE\u3001\u5206\u652F\u548C\u63D0\u4EA4\u8BE6\u60C5",
    "git.branches": "\u5206\u652F",
    "git.showAll": "\u663E\u793A\u5168\u90E8",
    "git.showRemote": "\u663E\u793A\u8FDC\u7A0B\u5206\u652F",
    "git.filterCommits": "\u7B5B\u9009\u63D0\u4EA4 / \u4F5C\u8005 / hash\u2026",
    "edit.float": "\u6D6E\u52A8\u7A97\u53E3\u6253\u5F00",
    "edit.dock": "\u8FD8\u539F\u5230\u4FA7\u680F",
    "edit.refresh": "\u5237\u65B0",
    "search.placeholder": "\u5728\u6587\u4EF6\u4E2D\u641C\u7D22",
    "search.hint": "\u8F93\u5165\u5173\u952E\u8BCD\uFF0CEnter \u641C\u7D22\u6574\u4E2A\u5DE5\u4F5C\u533A",
    "search.run": "\u641C\u7D22",
    "search.filters": "\u641C\u7D22\u8FC7\u6EE4",
    "search.include": "\u5305\u542B\uFF08glob\uFF0C\u9017\u53F7\u5206\u9694\uFF09",
    "search.exclude": "\u6392\u9664\uFF08glob\uFF0C\u9017\u53F7\u5206\u9694\uFF09",
    "search.noResults": "\u6CA1\u6709\u5339\u914D",
    "search.truncated": "\u7ED3\u679C\u8FC7\u591A\uFF0C\u4EC5\u663E\u793A\u524D 500 \u6761",
    "git.graphColumn": "Graph",
    "git.description": "\u8BF4\u660E",
    "git.date": "\u65E5\u671F",
    "git.author": "\u4F5C\u8005",
    "git.commit": "\u63D0\u4EA4",
    "git.fetch": "\u83B7\u53D6\u8FDC\u7A0B\u66F4\u65B0",
    "git.refresh": "\u5237\u65B0",
    "git.searchPlaceholder": "\u641C\u7D22\u63D0\u4EA4 hash / message / \u4F5C\u8005\u2026",
    "edit.loadingDetails": "\u52A0\u8F7D\u63D0\u4EA4\u8BE6\u60C5\u2026",
    "edit.close": "\u5173\u95ED",
    "git.parents": "\u7236\u63D0\u4EA4",
    "git.committer": "\u63D0\u4EA4\u8005",
    "git.message": "\u63D0\u4EA4\u4FE1\u606F",
    "git.changedFiles": "\u53D8\u66F4\u6587\u4EF6",
    "git.noFiles": "\u6CA1\u6709\u53D8\u66F4\u6587\u4EF6",
    "git.diff": "\u4FEE\u6539\u5BF9\u6BD4",
    "edit.loadingDiff": "\u6B63\u5728\u52A0\u8F7D\u5BF9\u6BD4\u2026",
    "edit.binaryDiff": "\u4E8C\u8FDB\u5236\u6587\u4EF6\uFF0C\u65E0\u6CD5\u663E\u793A\u6587\u672C\u5BF9\u6BD4",
    "edit.minimap": "\u5207\u6362\u53F3\u4FA7\u7F29\u7565\u56FE",
    "edit.discardChanges": "\u6709\u672A\u4FDD\u5B58\u4FEE\u6539\uFF0C\u786E\u5B9A\u5173\u95ED\uFF1F",
    "edit.emptyDir": "\u7A7A\u76EE\u5F55",
    "edit.hexPreview": "\u5341\u516D\u8FDB\u5236\u9884\u89C8",
    "edit.hexTitle": "\u5341\u516D\u8FDB\u5236\u9884\u89C8",
    "edit.binaryHint": "\u65E0\u6CD5\u8BC6\u522B\u6B64\u683C\u5F0F\uFF0C\u53EF\u4EE5\u5C1D\u8BD5\u5341\u516D\u8FDB\u5236\u9884\u89C8\u3002",
    "edit.preview": "\u9884\u89C8",
    "edit.zoomIn": "\u653E\u5927",
    "edit.zoomOut": "\u7F29\u5C0F",
    "edit.fitImage": "\u9002\u5E94\u7A97\u53E3",
    "edit.markdownPreview": "\u9884\u89C8 Markdown",
    "edit.edit": "\u7F16\u8F91",
    "explorer.title": "\u8D44\u6E90\u7BA1\u7406\u5668",
    "search.title": "\u641C\u7D22",
    "scm.title": "\u6E90\u4EE3\u7801\u7BA1\u7406",
    "scm.noRepo": "\u4E0D\u662F Git \u4ED3\u5E93",
    "scm.clean": "\u6CA1\u6709\u672A\u63D0\u4EA4\u53D8\u66F4",
    "help.title": "\u5F00\u59CB\u4F7F\u7528\u7F16\u8F91\u5668",
    "help.lead": "\u4ECE\u5DE6\u4FA7\u8D44\u6E90\u7BA1\u7406\u5668\u6253\u5F00\u6587\u4EF6\uFF0C\u6216\u4F7F\u7528\u4EE5\u4E0B\u5FEB\u6377\u952E\u3002",
    "help.save": "\u4FDD\u5B58\u5F53\u524D\u6587\u4EF6",
    "help.find": "\u5728\u7F16\u8F91\u5668\u4E2D\u67E5\u627E",
    "help.search": "\u641C\u7D22\u6574\u4E2A\u5DE5\u4F5C\u533A",
    "help.files": "\u6253\u5F00\u6587\u4EF6\u7F16\u8F91\u5668",
    "help.graph": "\u6253\u5F00\u63D0\u4EA4\u56FE",
    "help.commitSearch": "\u641C\u7D22\u63D0\u4EA4 hash / message",
    "help.closeTab": "\u5173\u95ED editor \u6807\u7B7E\u9875",
    "help.nextTab": "\u5207\u6362\u4E0A\u4E00\u4E2A / \u4E0B\u4E00\u4E2A editor \u6807\u7B7E\u9875",
    "help.selectTab": "\u9009\u62E9\u7B2C 1\u20139 \u4E2A editor \u6807\u7B7E\u9875",
    "help.escape": "\u5173\u95ED\u83DC\u5355 / \u53D6\u6D88\u9884\u89C8",
    "settings.gitIntercept.title": "Git \u5DE5\u5177\u62E6\u622A",
    "settings.gitIntercept.description": "\u62E6\u622A Agent \u53D1\u8D77\u7684 git commit\uFF0C\u5FC5\u987B\u5728\u6E90\u4EE3\u7801\u7BA1\u7406\u4E2D\u4EBA\u5DE5\u5BA1\u9605\u5E76\u63D0\u4EA4\u3002",
    "settings.gitIntercept.enable": "\u62E6\u622A git commit",
    "settings.gitIntercept.hint": "\u542F\u7528\u540E\uFF0CAgent \u7684 git commit \u4F1A\u88AB\u62D2\u7EDD\uFF1B\u624B\u52A8\u63D0\u4EA4\u4E0D\u53D7\u5F71\u54CD\u3002",
    "scm.init": "\u521D\u59CB\u5316 Git \u4ED3\u5E93",
    "scm.changes": "\u53D8\u66F4",
    "scm.staged": "\u5DF2\u6682\u5B58",
    "scm.unstaged": "\u672A\u6682\u5B58",
    "scm.stageAll": "\u5168\u90E8\u6682\u5B58",
    "scm.unstageAll": "\u5168\u90E8\u53D6\u6D88\u6682\u5B58",
    "scm.commitMessage": "\u63D0\u4EA4\u4FE1\u606F\u2026",
    "scm.commit": "\u63D0\u4EA4",
    "scm.remotes": "\u8FDC\u7AEF",
    "scm.saveRemote": "\u4FDD\u5B58\u8FDC\u7AEF",
    "scm.openRemote": "\u6253\u5F00\u8FDC\u7AEF",
    "scm.toggleView": "\u5207\u6362\u6811\u72B6/\u5E73\u94FA",
    "search.caseSensitive": "\u533A\u5206\u5927\u5C0F\u5199",
    "search.wholeWord": "\u5168\u8BCD\u5339\u914D",
    "search.regex": "\u6B63\u5219\u8868\u8FBE\u5F0F",
    "search.replace": "\u66FF\u6362",
    "search.replaceAll": "\u5168\u90E8\u66FF\u6362",
    "search.preserveCase": "\u4FDD\u7559\u5927\u5C0F\u5199",
    "search.clear": "\u6E05\u9664\u641C\u7D22",
    "search.collapseAll": "\u5168\u90E8\u6298\u53E0",
    "search.toggleReplace": "\u5207\u6362\u66FF\u6362",
    "search.includeLabel": "\u5305\u542B\u7684\u6587\u4EF6",
    "search.excludeLabel": "\u6392\u9664\u7684\u6587\u4EF6",
    "search.includePlaceholder": "\u4F8B\u5982 *.ts, src/**/include",
    "explorer.newFile": "\u65B0\u5EFA\u6587\u4EF6",
    "explorer.newFolder": "\u65B0\u5EFA\u6587\u4EF6\u5939",
    "explorer.collapseAll": "\u5168\u90E8\u6298\u53E0",
    "explorer.newFilePrompt": "\u65B0\u6587\u4EF6\u540D",
    "explorer.newFolderPrompt": "\u65B0\u6587\u4EF6\u5939\u540D",
    "search.dismissResult": "\u9690\u85CF\u6B64\u7ED3\u679C / \u66FF\u6362\u65F6\u6392\u9664",
    "scm.merge": "\u5408\u5E76\u5230\u5F53\u524D\u5206\u652F",
    "scm.mergeConfirm": "\u786E\u5B9A\u5C06 {branch} \u5408\u5E76\u5230\u5F53\u524D\u5206\u652F\uFF1F",
    "scm.rebase": "Rebase \u5230\u8BE5\u5206\u652F",
    "scm.rebaseConfirm": "\u786E\u5B9A\u5C06\u5F53\u524D\u5206\u652F rebase \u5230 {branch}\uFF1F",
    "scm.branches": "\u5206\u652F",
    "scm.branchHint": "\u70B9\u51FB\u5206\u652F\u5207\u6362 \xB7 \u21C9 merge \xB7 \u293A rebase",
    "scm.current": "\u5F53\u524D\u5206\u652F",
    "scm.searchBranches": "\u641C\u7D22\u5206\u652F",
    "scm.local": "\u672C\u5730",
    "scm.remote": "\u8FDC\u7A0B",
    "scm.newBranch": "\u6307\u5B9A\u65B0\u5206\u652F\u540D\u79F0\u2026",
    "scm.autoName": "\u81EA\u52A8\u547D\u540D",
    "scm.newBranchPrompt": "\u65B0\u5206\u652F\u540D\u79F0",
    "scm.fetchRemoteBranches": "\u83B7\u53D6\u8FDC\u7A0B\u5206\u652F",
    "scm.doubleClickEdit": "\u53CC\u51FB\u7F16\u8F91\u8FDC\u7A0B\u5730\u5740",
    "scm.remoteName": "\u540D\u79F0",
    "scm.remoteUrl": "\u5730\u5740",
    "scm.noRemotes": "\u6CA1\u6709\u914D\u7F6E\u8FDC\u7A0B",
    "scm.addRemote": "\u65B0\u5EFA\u8FDC\u7A0B",
    "scm.remoteNamePlaceholder": "\u540D\u79F0",
    "scm.remoteUrlPlaceholder": "https://\u2026 \u6216 git@\u2026",
    "scm.remoteNameInvalid": "\u8FDC\u7A0B\u540D\u79F0\u53EA\u80FD\u5305\u542B\u5B57\u6BCD\u3001\u6570\u5B57\u3001\u70B9\u3001\u4E0B\u5212\u7EBF\u6216\u77ED\u6A2A\u7EBF\u3002",
    "scm.remoteUrlInvalid": "\u8BF7\u586B\u5199\u8FDC\u7A0B\u5730\u5740\u3002",
    "scm.remoteExists": "\u8FDC\u7A0B \u201C{name}\u201D \u5DF2\u5B58\u5728\u3002",
    "common.discard": "\u653E\u5F03\u4FEE\u6539",
    "common.error": "\u9519\u8BEF",
    "session.delete": "\u5220\u9664\u4F1A\u8BDD",
    "session.deleteTitle": "\u5220\u9664\u4F1A\u8BDD\uFF1F",
    "session.deleteDescription": "\u4F1A\u8BDD\u300C{title}\u300D\u53CA\u5176\u672C\u5730\u65E5\u5FD7\u6587\u4EF6\u4F1A\u88AB\u6C38\u4E45\u5220\u9664\uFF0C\u65E0\u6CD5\u6062\u590D\u3002\u6B63\u5728\u8FD0\u884C\u7684\u5DE5\u4F5C\u4F1A\u5148\u505C\u6B62\u3002",
    "session.deleteFailed": "\u5220\u9664\u4F1A\u8BDD\u5931\u8D25",
    "session.untitled": "\u672A\u547D\u540D\u4F1A\u8BDD",
    "settings.workspaces.move": "\u79FB\u52A8/\u590D\u5236",
    "settings.workspaces.moveAction": "\u79FB\u52A8\u5DE5\u4F5C\u533A\u2026",
    "settings.move.title": "\u79FB\u52A8\u5DE5\u4F5C\u533A",
    "settings.move.description": "\u5C06\u5DE5\u4F5C\u533A\u79FB\u52A8\u5230\u672C\u673A\u6216\u8FDC\u7A0B\u3002\u9ED8\u8BA4\u79FB\u52A8\uFF1B\u52FE\u9009\u201C\u590D\u5236\u800C\u4E0D\u662F\u79FB\u52A8\u201D\u53EF\u4FDD\u7559\u6E90\u5DE5\u4F5C\u533A\u3002",
    "settings.move.remote": "\u8FDC\u7A0B",
    "settings.move.local": "\u672C\u5730",
    "settings.move.sessionCount": "{count} \u4E2A\u4F1A\u8BDD",
    "settings.move.runLocal": "\u79FB\u52A8\u5230\u672C\u5730",
    "settings.move.runRemote": "\u79FB\u52A8\u5230\u8FDC\u7A0B",
    "settings.move.copy": "\u590D\u5236\u800C\u4E0D\u662F\u79FB\u52A8\uFF08\u4FDD\u7559\u6E90\uFF09",
    "settings.move.copyHint": "\u590D\u5236\uFF1A\u4FDD\u7559\u6E90\u5DE5\u4F5C\u533A\u3001\u6E90\u76EE\u5F55\u548C\u6E90\u4F1A\u8BDD\uFF1B\u76EE\u6807\u5DE5\u4F5C\u533A\u72EC\u7ACB\u5B58\u5728\u3002",
    "settings.move.moveHint": "\u79FB\u52A8\uFF08\u9ED8\u8BA4\uFF09\uFF1A\u5220\u9664\u6E90\u5DE5\u4F5C\u533A\u3001\u6E90\u76EE\u5F55\u53CA\u5176\u4F1A\u8BDD\uFF08\u4F1A\u8BDD\u5148\u5220\u9664\uFF09\uFF0C\u64CD\u4F5C\u4E0D\u53EF\u64A4\u9500\u3002",
    "settings.move.done": "\u5DE5\u4F5C\u533A\u5DF2\u5C31\u7EEA\uFF1A{path}",
    "settings.delete.title": "\u5220\u9664\u5DE5\u4F5C\u533A\uFF1F",
    "settings.delete.description": "\u5220\u9664\u5DE5\u4F5C\u533A\u300C{title}\u300D\u3002\u9ED8\u8BA4\u53EA\u79FB\u9664 DSH \u767B\u8BB0\u5E76\u4FDD\u7559\u8FDC\u7AEF\u76EE\u5F55\u3002",
    "settings.delete.sessions": "\u540C\u65F6\u6C38\u4E45\u5220\u9664\u5176\u4E0B\u6240\u6709\u4F1A\u8BDD\uFF08{count} \u4E2A\uFF09",
    "settings.delete.directory": "\u540C\u65F6\u5220\u9664\u8FDC\u7AEF\u76EE\u5F55",
    "settings.delete.container": "\u540C\u65F6\u5220\u9664 Docker \u5BB9\u5668",
    "settings.delete.directoryWarning": "\u76EE\u5F55\u5220\u9664\u4E0D\u53EF\u64A4\u9500\uFF0C\u4F1A\u76F4\u63A5\u5220\u9664\u8FDC\u7AEF\u5DE5\u4F5C\u533A\u76EE\u5F55\u3002\u8BF7\u786E\u8BA4\u8DEF\u5F84\u65E0\u8BEF\u3002",
    "settings.delete.done": "\u5DE5\u4F5C\u533A\u5DF2\u5220\u9664\uFF1B\u540C\u65F6\u5220\u9664\u4E86 {count} \u4E2A\u4F1A\u8BDD\u3002",
    "settings.delete.partial": "\u6709 {count} \u4E2A\u4F1A\u8BDD\u672A\u80FD\u5220\u9664",
    "edit.hideLeft": "\u9690\u85CF\u5DE6\u4FA7\u9762\u677F",
    "edit.showLeft": "\u663E\u793A\u5DE6\u4FA7\u9762\u677F",
    "settings.connections.rootPath": "\u6839\u5DE5\u4F5C\u533A\u76EE\u5F55",
    "settings.connections.rootPathHint": "\u65B0\u5EFA\u8FDE\u63A5\u65F6\u9ED8\u8BA4\u4F7F\u7528 /home/<user>/workspace\uFF0C\u5E76\u968F\u7528\u6237\u540D\u5B57\u6BB5\u53D8\u5316\uFF1B\u624B\u52A8\u7F16\u8F91\u6839\u76EE\u5F55\u540E\u4E0D\u518D\u8DDF\u968F\u3002\u6240\u6709\u8FDC\u7A0B\u8DEF\u5F84\u90FD\u5FC5\u987B\u4F4D\u4E8E\u6B64\u76EE\u5F55\u4E0B\u3002",
    "settings.move.projectName": "\u9879\u76EE\u540D",
    "settings.move.rootHint": "\u8FDC\u7A0B\u8DEF\u5F84\u9ED8\u8BA4\u5728\u6839\u5DE5\u4F5C\u533A {root} \u4E0B\u751F\u6210\uFF1B\u4E5F\u53EF\u4EE5\u624B\u52A8\u4FEE\u6539\u3002",
    "settings.move.rootMissing": "\u8BE5\u8FDE\u63A5\u8FD8\u6CA1\u6709\u6839\u5DE5\u4F5C\u533A\u76EE\u5F55\uFF0C\u8BF7\u5148\u5728\u8FDE\u63A5\u8BBE\u7F6E\u4E2D\u914D\u7F6E\u3002",
    "settings.move.pathHint": "\u7559\u7A7A\u5219\u4F7F\u7528\u63D0\u793A\u4E2D\u7684\u9ED8\u8BA4\u8DEF\u5F84\uFF1B\u76EE\u6807\u5FC5\u987B\u4E0D\u5B58\u5728\u6216\u4E3A\u7A7A\u76EE\u5F55\u3002",
    "settings.move.pathOutsideRoot": "\u8FDC\u7A0B\u8DEF\u5F84\u5FC5\u987B\u4F4D\u4E8E\u6839\u5DE5\u4F5C\u533A\u76EE\u5F55 {root} \u4E0B\u3002",
    "settings.move.moveSessions": "\u540C\u65F6\u79FB\u52A8 Chat Session",
    "dialog.remote.rootHint": "\u6839\u5DE5\u4F5C\u533A\uFF1A{root}\uFF1B\u65B0\u5EFA\u9879\u76EE\u5FC5\u987B\u4F4D\u4E8E\u6B64\u76EE\u5F55\u4E0B\uFF0C\u4E14\u76EE\u6807\u4E0D\u80FD\u662F\u975E\u7A7A\u76EE\u5F55\u3002",
    "error.remotePathOutsideRoot": "\u8FDC\u7A0B\u8DEF\u5F84\u5FC5\u987B\u4F4D\u4E8E\u6839\u5DE5\u4F5C\u533A {root} \u4E0B\u3002",
    "settings.delete.sessionsWarning": "\u5176\u4E0B\u6240\u6709\u4F1A\u8BDD\u53CA\u5176\u672C\u673A\u65E5\u5FD7\u4F1A\u88AB\u6C38\u4E45\u5220\u9664\uFF0C\u65E0\u6CD5\u6062\u590D\u3002",
    "menu.file.newFile": "\u65B0\u5EFA\u6587\u4EF6",
    "menu.file.newFolder": "\u65B0\u5EFA\u6587\u4EF6\u5939",
    "menu.file.name": "\u540D\u79F0",
    "menu.file.rename": "\u91CD\u547D\u540D",
    "menu.file.duplicate": "\u590D\u5236\u4E00\u4EFD",
    "menu.file.delete": "\u5220\u9664",
    "menu.file.deleteFileTitle": "\u5220\u9664\u6587\u4EF6",
    "menu.file.deleteFolderTitle": "\u5220\u9664\u6587\u4EF6\u5939",
    "menu.file.deleteConfirm": "\u786E\u5B9A\u5220\u9664\u300C{name}\u300D\uFF1F\u6B64\u64CD\u4F5C\u4E0D\u53EF\u64A4\u9500\u3002",
    "menu.file.copyPath": "\u590D\u5236\u8DEF\u5F84",
    "menu.file.copyRelative": "\u590D\u5236\u76F8\u5BF9\u8DEF\u5F84",
    "menu.file.refresh": "\u5237\u65B0",
    "menu.file.collapse": "\u5168\u90E8\u6298\u53E0",
    "menu.tab.close": "\u5173\u95ED",
    "menu.tab.closeOthers": "\u5173\u95ED\u5176\u4ED6",
    "menu.tab.closeRight": "\u5173\u95ED\u53F3\u4FA7\u6807\u7B7E\u9875",
    "menu.tab.closeLeft": "\u5173\u95ED\u5DE6\u4FA7\u6807\u7B7E\u9875",
    "menu.tab.closeSaved": "\u5173\u95ED\u5DF2\u4FDD\u5B58",
    "menu.tab.closeAll": "\u5168\u90E8\u5173\u95ED",
    "menu.tab.discardMany": "\u6709 {count} \u4E2A\u672A\u4FDD\u5B58\u7684\u6807\u7B7E\u9875\uFF0C\u786E\u5B9A\u653E\u5F03\u4FEE\u6539\u5E76\u5173\u95ED\uFF1F",
    "menu.scm.openDiff": "\u6253\u5F00\u5DEE\u5F02",
    "menu.scm.stage": "\u6682\u5B58",
    "menu.scm.unstage": "\u53D6\u6D88\u6682\u5B58",
    "menu.scm.restoreFile": "\u8FD8\u539F\u6587\u4EF6",
    "menu.scm.restoreFolder": "\u8FD8\u539F\u6587\u4EF6\u5939",
    "menu.scm.restoreTitle": "\u8FD8\u539F\u66F4\u6539",
    "menu.scm.restoreConfirm": "\u786E\u5B9A\u8FD8\u539F\u9009\u4E2D\u7684 {count} \u4E2A\u6587\u4EF6\uFF1F\u672A\u4FDD\u5B58\u7684\u66F4\u6539\u4F1A\u4E22\u5931\u3002",
    "menu.scm.restore": "\u8FD8\u539F",
    "settings.delete.menuLabel": "\u5220\u9664\u5DE5\u4F5C\u533A",
    "settings.delete.unknown": "\u627E\u4E0D\u5230\u8FD9\u4E2A\u5DE5\u4F5C\u533A\uFF0C\u53EF\u80FD\u5DF2\u88AB\u5220\u9664\u3002",
    "settings.delete.menuAction": "\u5220\u9664\u5DE5\u4F5C\u533A\u2026",
    "settings.delete.descriptionLocal": "\u5220\u9664\u5DE5\u4F5C\u533A\u300C{title}\u300D\u3002\u9ED8\u8BA4\u53EA\u79FB\u9664 DSH \u767B\u8BB0\uFF0C\u672C\u5730\u76EE\u5F55\u4E0D\u4F1A\u88AB\u5220\u9664\u3002",
    "settings.delete.files": "\u540C\u65F6\u5220\u9664\u5DE5\u4F5C\u533A\u6587\u4EF6\uFF08\u4E0D\u53EF\u6062\u590D\uFF09",
    "settings.delete.filesWarning": "\u5DE5\u4F5C\u533A\u76EE\u5F55\u53CA\u5176\u4E2D\u7684\u6587\u4EF6\u5C06\u88AB\u6C38\u4E45\u5220\u9664\uFF0C\u65E0\u6CD5\u6062\u590D\u3002",
    "settings.move.pendingTitle": "\u5DE5\u4F5C\u533A\u6B63\u5728\u79FB\u52A8",
    "settings.move.pendingSession": "\u76EE\u6807\u5DE5\u4F5C\u533A\u6B63\u5728\u5EFA\u7ACB\uFF0C\u8BF7\u7B49\u5F85\u79FB\u52A8\u5B8C\u6210\u540E\u518D\u65B0\u5EFA\u4F1A\u8BDD\u3002",
    "settings.move.failedTitle": "\u79FB\u52A8\u5931\u8D25"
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
    "settings.convert.title": "Move workspace",
    "settings.convert.description": "Move a workspace between local and remote; move is the default and copy keeps the source.",
    "settings.convert.source": "Source workspace",
    "settings.convert.chooseSource": "Choose a workspace to move or copy",
    "settings.convert.direction": "Direction",
    "settings.convert.toLocal": "Remote \u2192 local (extract files only)",
    "settings.convert.toRemote": "Local \u2192 remote",
    "settings.convert.toLocalHint": "Copy remote files to local only; no Docker and no remote environment configuration.",
    "settings.convert.toRemoteHint": "Copy local files to remote; optionally create a Docker dev container.",
    "settings.convert.remotePath": "Remote target path",
    "settings.convert.localPath": "Local target path",
    "settings.convert.titlePlaceholder": "Defaults to the source workspace title",
    "settings.convert.connection": "SSH connection",
    "settings.convert.chooseConnection": "Choose a connection",
    "settings.convert.image": "Docker image",
    "settings.convert.docker": "Create a Docker dev container",
    "settings.convert.filesOnlyTitle": "Remote \u2192 local extracts files only",
    "settings.convert.filesOnly": "Move/copy only copies files to local storage and registers a local workspace; it creates no Docker container and does not keep the remote container configuration.",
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
    "settings.convert.runRemote": "Convert to remote",
    "edit.workspaceFiles": "Workspace files",
    "edit.workspaceFilesGuide": "File tree on the left, Monaco editor on the right",
    "edit.noFile": "No open files",
    "edit.loadingFiles": "Loading files\u2026",
    "edit.previewFailed": "Unable to preview this file",
    "edit.download": "Download file",
    "edit.binaryFile": "Binary file",
    "git.graphGuide": "Browse the full commit graph, branches and commit details",
    "git.branches": "Branches",
    "git.showAll": "Show all",
    "git.showRemote": "Show remote branches",
    "git.filterCommits": "Filter commits / author / hash\u2026",
    "edit.float": "Open in floating window",
    "edit.dock": "Dock panel",
    "edit.refresh": "Refresh",
    "search.placeholder": "Search in files",
    "search.hint": "Type a query and press Enter to search the workspace",
    "search.run": "Search",
    "search.filters": "Search filters",
    "search.include": "Include (glob, comma separated)",
    "search.exclude": "Exclude (glob, comma separated)",
    "search.noResults": "No matches",
    "search.truncated": "Too many results; showing the first 500",
    "git.graphColumn": "Graph",
    "git.description": "Description",
    "git.date": "Date",
    "git.author": "Author",
    "git.commit": "Commit",
    "git.fetch": "Fetch",
    "git.refresh": "Refresh",
    "git.searchPlaceholder": "Search commit hash / message / author\u2026",
    "edit.loadingDetails": "Loading commit details\u2026",
    "edit.close": "Close",
    "git.parents": "Parents",
    "git.committer": "Committer",
    "git.message": "Message",
    "git.changedFiles": "Changed files",
    "git.noFiles": "No changed files",
    "git.diff": "Diff",
    "edit.loadingDiff": "Loading diff\u2026",
    "edit.binaryDiff": "Binary file; no text diff available",
    "edit.minimap": "Toggle minimap",
    "edit.discardChanges": "This file has unsaved changes. Close anyway?",
    "edit.emptyDir": "Empty directory",
    "edit.hexPreview": "Hex preview",
    "edit.hexTitle": "Hex preview",
    "edit.binaryHint": "Unrecognized format. Try a hex preview.",
    "edit.preview": "Back to preview",
    "edit.zoomIn": "Zoom in",
    "edit.zoomOut": "Zoom out",
    "edit.fitImage": "Fit",
    "edit.markdownPreview": "Markdown preview",
    "edit.edit": "Edit",
    "explorer.title": "Explorer",
    "search.title": "Search",
    "scm.title": "Source Control",
    "scm.noRepo": "Not a Git repository",
    "scm.clean": "No uncommitted changes",
    "help.title": "Get started",
    "help.lead": "Open a file from Explorer, or use these shortcuts.",
    "help.save": "Save current file",
    "help.find": "Find in editor",
    "help.search": "Search workspace",
    "help.files": "Open file editor",
    "help.graph": "Open commit graph",
    "help.commitSearch": "Search commit hash / message",
    "help.closeTab": "Close editor tab",
    "help.nextTab": "Next / previous editor tab",
    "help.selectTab": "Select editor tab 1\u20139",
    "help.escape": "Close menu / cancel preview",
    "settings.gitIntercept.title": "Git tool interception",
    "settings.gitIntercept.description": "Intercept agent-initiated git commits and require manual review in Source Control.",
    "settings.gitIntercept.enable": "Intercept git commit",
    "settings.gitIntercept.hint": "When enabled, agent git commits are rejected; manual commits are unaffected.",
    "scm.init": "Initialize Git repository",
    "scm.changes": "Changes",
    "scm.staged": "Staged",
    "scm.unstaged": "Unstaged",
    "scm.stageAll": "Stage all",
    "scm.unstageAll": "Unstage all",
    "scm.commitMessage": "Commit message\u2026",
    "scm.commit": "Commit",
    "scm.remotes": "Remotes",
    "scm.saveRemote": "Save remote",
    "scm.openRemote": "Open remote",
    "scm.toggleView": "Toggle tree/flat",
    "search.caseSensitive": "Match case",
    "search.wholeWord": "Match whole word",
    "search.regex": "Use regular expression",
    "search.replace": "Replace",
    "search.replaceAll": "Replace all",
    "search.preserveCase": "Preserve case",
    "search.clear": "Clear search",
    "search.collapseAll": "Collapse all",
    "search.toggleReplace": "Toggle replace",
    "search.includeLabel": "files to include",
    "search.excludeLabel": "files to exclude",
    "search.includePlaceholder": "e.g. *.ts, src/**/include",
    "explorer.newFile": "New file",
    "explorer.newFolder": "New folder",
    "explorer.collapseAll": "Collapse all",
    "explorer.newFilePrompt": "New file name",
    "explorer.newFolderPrompt": "New folder name",
    "search.dismissResult": "Hide result / exclude from replace",
    "scm.merge": "Merge into current branch",
    "scm.mergeConfirm": "Merge {branch} into the current branch?",
    "scm.rebase": "Rebase onto this branch",
    "scm.rebaseConfirm": "Rebase the current branch onto {branch}?",
    "scm.branches": "Branches",
    "scm.branchHint": "Click to checkout \xB7 \u21C9 merge \xB7 \u293A rebase",
    "scm.current": "current",
    "scm.searchBranches": "Search branches",
    "scm.local": "Local",
    "scm.remote": "Remote",
    "scm.newBranch": "Specify new branch name\u2026",
    "scm.autoName": "Auto name",
    "scm.newBranchPrompt": "New branch name",
    "scm.fetchRemoteBranches": "Fetch remote branches",
    "scm.doubleClickEdit": "Double-click to edit remote URL",
    "scm.remoteName": "Name",
    "scm.remoteUrl": "URL",
    "scm.noRemotes": "No remotes configured",
    "scm.addRemote": "New remote",
    "scm.remoteNamePlaceholder": "name",
    "scm.remoteUrlPlaceholder": "https://\u2026 or git@\u2026",
    "scm.remoteNameInvalid": "Remote name may only contain letters, digits, dots, underscores or dashes.",
    "scm.remoteUrlInvalid": "Remote URL is required.",
    "scm.remoteExists": 'Remote "{name}" already exists.',
    "common.discard": "Discard",
    "common.error": "Error",
    "session.delete": "Delete session",
    "session.deleteTitle": "Delete session?",
    "session.deleteDescription": "\u201C{title}\u201D and its local log files will be permanently deleted and cannot be restored. Running work stops first.",
    "session.deleteFailed": "Could not delete session",
    "session.untitled": "Untitled session",
    "settings.workspaces.move": "Move/copy",
    "settings.workspaces.moveAction": "Move workspace\u2026",
    "settings.move.title": "Move workspace",
    "settings.move.description": "Move a workspace to local or remote storage. Move is the default; check \u201CCopy instead of move\u201D to keep the source.",
    "settings.move.remote": "Remote",
    "settings.move.local": "Local",
    "settings.move.sessionCount": "{count} sessions",
    "settings.move.runLocal": "Move to local",
    "settings.move.runRemote": "Move to remote",
    "settings.move.copy": "Copy instead of move (keep source)",
    "settings.move.copyHint": "Copy: keep the source workspace, directory, and sessions; the target workspace exists independently.",
    "settings.move.moveHint": "Move (default): delete the source workspace, directory, and sessions (sessions are deleted first). This cannot be undone.",
    "settings.move.done": "Workspace ready: {path}",
    "settings.delete.title": "Delete workspace?",
    "settings.delete.description": "Delete workspace \u201C{title}\u201D. By default only the DSH registration is removed and the remote directory is kept.",
    "settings.delete.sessions": "Also permanently delete all of its sessions ({count})",
    "settings.delete.directory": "Also delete the remote directory",
    "settings.delete.container": "Also delete the Docker container",
    "settings.delete.directoryWarning": "Deleting the directory cannot be undone and removes the remote workspace directory. Verify the path first.",
    "settings.delete.done": "Workspace deleted; {count} sessions were deleted.",
    "settings.delete.partial": "{count} sessions could not be deleted",
    "edit.hideLeft": "Hide left panel",
    "edit.showLeft": "Show left panel",
    "settings.connections.rootPath": "Root workspace directory",
    "settings.connections.rootPathHint": "New connections default to /home/<user>/workspace and follow the username until you edit the root directory manually. All remote paths must stay inside it.",
    "settings.move.projectName": "Project name",
    "settings.move.rootHint": "The remote path is generated below the root workspace {root}; you can edit it.",
    "settings.move.rootMissing": "This connection has no root workspace directory. Configure one in the connection settings first.",
    "settings.move.pathHint": "Leave empty to use the hinted default path. The target must not exist or must be empty.",
    "settings.move.pathOutsideRoot": "The remote path must stay under the root workspace {root}.",
    "settings.move.moveSessions": "Move Chat Sessions too",
    "dialog.remote.rootHint": "Root workspace: {root}. New projects must stay below it and the target must not be a non-empty directory.",
    "error.remotePathOutsideRoot": "The remote path must stay under the root workspace {root}.",
    "settings.delete.sessionsWarning": "All sessions under this workspace and their local logs will be permanently deleted.",
    "menu.file.newFile": "New File",
    "menu.file.newFolder": "New Folder",
    "menu.file.name": "Name",
    "menu.file.rename": "Rename",
    "menu.file.duplicate": "Duplicate",
    "menu.file.delete": "Delete",
    "menu.file.deleteFileTitle": "Delete file",
    "menu.file.deleteFolderTitle": "Delete folder",
    "menu.file.deleteConfirm": "Delete \u201C{name}\u201D? This cannot be undone.",
    "menu.file.copyPath": "Copy Path",
    "menu.file.copyRelative": "Copy Relative Path",
    "menu.file.refresh": "Refresh",
    "menu.file.collapse": "Collapse All",
    "menu.tab.close": "Close",
    "menu.tab.closeOthers": "Close Others",
    "menu.tab.closeRight": "Close Tabs to the Right",
    "menu.tab.closeLeft": "Close Tabs to the Left",
    "menu.tab.closeSaved": "Close Saved",
    "menu.tab.closeAll": "Close All",
    "menu.tab.discardMany": "{count} tabs have unsaved changes. Discard them and close?",
    "menu.scm.openDiff": "Open Diff",
    "menu.scm.stage": "Stage",
    "menu.scm.unstage": "Unstage",
    "menu.scm.restoreFile": "Restore File",
    "menu.scm.restoreFolder": "Restore Folder",
    "menu.scm.restoreTitle": "Restore changes",
    "menu.scm.restoreConfirm": "Restore the selected {count} file(s)? Unsaved changes will be lost.",
    "menu.scm.restore": "Restore",
    "settings.delete.menuLabel": "Delete workspace",
    "settings.delete.unknown": "This workspace could not be found; it may already be deleted.",
    "settings.delete.menuAction": "Delete workspace\u2026",
    "settings.delete.descriptionLocal": "Delete workspace \u201C{title}\u201D. By default only the DSH registration is removed; the local directory is kept.",
    "settings.delete.files": "Also delete workspace files (cannot be undone)",
    "settings.delete.filesWarning": "The workspace directory and its files will be permanently deleted.",
    "settings.move.pendingTitle": "Workspace is moving",
    "settings.move.pendingSession": "The target workspace is still being prepared. Wait for the move to finish before creating a session.",
    "settings.move.failedTitle": "Move failed"
  }
};

// src/client/core/i18n.js
var NAMESPACE = "remote-workspaces";
function interpolate(text, params) {
  if (typeof text !== "string" || params === void 0) return text;
  return text.replace(/\{(\w+)\}/gu, (match, key) => params[key] === void 0 ? match : String(params[key]));
}
function installLocale(ctx) {
  const register = (locale, dict) => ctx.effect(() => ctx.locale.register(NAMESPACE, locale, dict), `remote-workspaces: locale ${locale}`);
  register("zh", zh_default.ui);
  register("en", en_default.ui);
  const bound = ctx.locale.bind(NAMESPACE);
  return (key, params) => interpolate(bound(key), params);
}

// src/client/features/settings/SettingsSection.jsx
var import_react5 = require("react");

// src/client/core/api.js
var import_react2 = require("react");
var HTTP_ROUTE = "api/dsh-remote-workspaces/rpc";
var WS_ROUTE = "api/dsh-remote-workspaces/ws";
var RPC_TIMEOUT_MS = 12e4;
var CONNECT_TIMEOUT_MS = 5e3;
var RETRY_AFTER_MS = 6e4;
var socket;
var connecting;
var heartbeat;
var requestSeq = 0;
var retryAfter = 0;
var pending = /* @__PURE__ */ new Map();
function responseError(error) {
  const result = new Error(error?.message ?? "RPC failed");
  if (typeof error?.code === "string") result.code = error.code;
  return result;
}
function transportError(message) {
  const error = new Error(message);
  error.transport = true;
  return error;
}
function websocketUrl() {
  const url = new URL(WS_ROUTE, document.baseURI);
  url.protocol = url.protocol === "https:" ? "wss:" : "ws:";
  return url.toString();
}
function rejectPending(error) {
  for (const entry of pending.values()) {
    clearTimeout(entry.timer);
    entry.reject(error);
  }
  pending.clear();
}
function openSocket() {
  if (typeof WebSocket !== "function") return Promise.reject(transportError("WebSocket is unavailable"));
  if (socket?.readyState === WebSocket.OPEN) return Promise.resolve(socket);
  if (connecting !== void 0) return connecting;
  if (Date.now() < retryAfter) return Promise.reject(transportError("WebSocket is cooling down"));
  connecting = new Promise((resolve, reject) => {
    let settled = false;
    const ws = new WebSocket(websocketUrl());
    const timer = setTimeout(() => {
      if (settled) return;
      settled = true;
      connecting = void 0;
      retryAfter = Date.now() + RETRY_AFTER_MS;
      try {
        ws.close();
      } catch {
      }
      reject(transportError("WebSocket connection timed out"));
    }, CONNECT_TIMEOUT_MS);
    const fail = (message) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      connecting = void 0;
      retryAfter = Date.now() + RETRY_AFTER_MS;
      try {
        ws.close();
      } catch {
      }
      reject(transportError(message));
    };
    ws.onopen = () => {
      if (settled) {
        try {
          ws.close();
        } catch {
        }
        return;
      }
      settled = true;
      clearTimeout(timer);
      connecting = void 0;
      retryAfter = 0;
      socket = ws;
      if (heartbeat !== void 0) clearInterval(heartbeat);
      heartbeat = setInterval(() => {
        try {
          if (ws.readyState === WebSocket.OPEN) ws.send('{"type":"ping"}');
        } catch {
        }
      }, 25e3);
      resolve(ws);
    };
    ws.onmessage = (event) => {
      if (typeof event.data !== "string") return;
      let message;
      try {
        message = JSON.parse(event.data);
      } catch {
        return;
      }
      if (message?.type === "pong") return;
      const entry = pending.get(message?.id);
      if (entry === void 0) return;
      pending.delete(message.id);
      clearTimeout(entry.timer);
      if (message.ok === true) entry.resolve(message.value);
      else entry.reject(responseError(message.error));
    };
    ws.onerror = () => fail("WebSocket connection failed");
    ws.onclose = () => {
      const current = socket === ws;
      if (current) {
        socket = void 0;
        if (heartbeat !== void 0) {
          clearInterval(heartbeat);
          heartbeat = void 0;
        }
      }
      if (!settled) fail("WebSocket connection closed");
      else if (current) rejectPending(responseError({ code: "REMOTE_CONNECTION_CLOSED", message: "WebSocket connection closed" }));
    };
  });
  return connecting;
}
async function websocketRpc(endpoint, payload) {
  const ws = await openSocket();
  return new Promise((resolve, reject) => {
    const id = ++requestSeq;
    const timer = setTimeout(() => {
      pending.delete(id);
      reject(responseError({ code: "REMOTE_TIMEOUT", message: "RPC timed out" }));
    }, RPC_TIMEOUT_MS);
    pending.set(id, { resolve, reject, timer });
    try {
      ws.send(JSON.stringify({ id, endpoint, payload }));
    } catch (cause) {
      pending.delete(id);
      clearTimeout(timer);
      reject(transportError(cause instanceof Error ? cause.message : String(cause)));
    }
  });
}
async function httpRpc(endpoint, payload = {}) {
  const url = new URL(HTTP_ROUTE, document.baseURI);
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
async function rpc(endpoint, payload = {}) {
  try {
    return await websocketRpc(endpoint, payload);
  } catch (error) {
    if (error?.transport !== true) throw error;
    return httpRpc(endpoint, payload);
  }
}
var descriptorPromise;
var descriptorValue = { connections: [], workspaces: [], images: [] };
var descriptorListeners = /* @__PURE__ */ new Set();
function loadDescriptors(force = false) {
  if (force) descriptorPromise = void 0;
  if (descriptorPromise === void 0) {
    descriptorPromise = rpc("descriptors").then((value) => {
      descriptorValue = value;
      for (const listener2 of descriptorListeners) listener2();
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
    const listener2 = () => setValue(descriptorValue);
    descriptorListeners.add(listener2);
    return () => {
      alive = false;
      descriptorListeners.delete(listener2);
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

// src/client/core/dialogs.jsx
var import_react3 = require("react");
var import_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
var queue = [];
var listener;
var sequence = 0;
function notify() {
  listener?.();
}
function enqueue(request3) {
  return new Promise((resolve) => {
    queue.push({ ...request3, id: ++sequence, resolve });
    notify();
  });
}
function finish(request3, value) {
  const index = queue.indexOf(request3);
  if (index === -1) return;
  queue.splice(index, 1);
  request3.resolve(value);
  notify();
}
function confirmDialog(options) {
  return enqueue({
    kind: "confirm",
    confirmLabel: "OK",
    cancelLabel: "Cancel",
    tone: "warning",
    ...options
  });
}
function alertDialog(options) {
  return enqueue({ kind: "alert", closeLabel: "Close", ...options });
}
function promptDialog(options) {
  return enqueue({
    kind: "prompt",
    label: "",
    initialValue: "",
    confirmLabel: "OK",
    cancelLabel: "Cancel",
    ...options
  });
}
function PromptBody({ request: request3, value, onChange, onSubmit }) {
  return h(
    "label",
    { className: "drw-native-dialog-field" },
    request3.label ? h("span", null, request3.label) : null,
    h(import_dsh_client_ui_primitives.Input, {
      value,
      placeholder: request3.placeholder ?? "",
      "data-modal-autofocus": "true",
      onChange: (event) => onChange(event.target.value),
      onKeyDown: (event) => {
        if (event.key === "Enter") {
          event.preventDefault();
          onSubmit();
        }
      }
    })
  );
}
function PromptDialog({ request: request3 }) {
  const [value, setValue] = (0, import_react3.useState)(request3.initialValue ?? "");
  const submit = () => {
    const text = value.trim();
    if (text === "") return;
    finish(request3, text);
  };
  return h(import_dsh_client_ui_primitives.Modal, {
    open: true,
    width: "sm",
    title: request3.title,
    description: request3.description,
    closeLabel: request3.cancelLabel,
    onClose: () => finish(request3, null),
    footer: h(
      Fragment,
      null,
      h(import_dsh_client_ui_primitives.Button, { variant: "outline", onClick: () => finish(request3, null) }, request3.cancelLabel),
      h(import_dsh_client_ui_primitives.Button, { variant: "primary", onClick: submit }, request3.confirmLabel)
    )
  }, h(PromptBody, { request: request3, value, onChange: setValue, onSubmit: submit }));
}
function ChoiceDialog({ request: request3 }) {
  return h(import_dsh_client_ui_primitives.Modal, {
    open: true,
    width: "sm",
    title: request3.title,
    description: request3.description,
    closeLabel: request3.kind === "confirm" ? request3.cancelLabel : request3.closeLabel,
    tone: request3.kind === "confirm" ? request3.tone : void 0,
    onClose: () => finish(request3, request3.kind === "confirm" ? false : void 0),
    footer: request3.kind === "confirm" ? h(
      Fragment,
      null,
      h(import_dsh_client_ui_primitives.Button, { variant: "outline", onClick: () => finish(request3, false) }, request3.cancelLabel),
      h(import_dsh_client_ui_primitives.Button, { variant: "primary", onClick: () => finish(request3, true) }, request3.confirmLabel)
    ) : h(import_dsh_client_ui_primitives.Button, { variant: "primary", onClick: () => finish(request3, void 0) }, request3.closeLabel)
  });
}
function DialogHost() {
  const [current, setCurrent] = (0, import_react3.useState)(queue[0] ?? null);
  (0, import_react3.useEffect)(() => {
    const update = () => setCurrent(queue[0] ?? null);
    listener = update;
    update();
    return () => {
      if (listener === update) listener = void 0;
    };
  }, []);
  if (current === null) return null;
  return current.kind === "prompt" ? h(PromptDialog, { key: current.id, request: current }) : h(ChoiceDialog, { key: current.id, request: current });
}

// src/client/components/icons.jsx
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
function PlusIcon({ size }) {
  return h(Icon, { size }, h("path", { d: "M8 3v10M3 8h10" }));
}
function MinusIcon({ size }) {
  return h(Icon, { size }, h("path", { d: "M3 8h10" }));
}
function ListIcon({ size }) {
  return h(
    Icon,
    { size },
    h("path", { d: "M3 4.5h10M3 8h10M3 11.5h10" })
  );
}
function TreeIcon({ size }) {
  return h(
    Icon,
    { size },
    h("path", { d: "M3 3.5h4v3H3zM3 9.5h4v3H3zM9 6.5h4v3H9zM5 6.5v3" })
  );
}
function PanelLeftIcon({ size }) {
  return h(
    Icon,
    { size },
    h("rect", { x: 2.5, y: 2.5, width: 11, height: 11, rx: 1.2 }),
    h("path", { d: "M6.2 2.8v10.4" })
  );
}
function MoveWorkspaceIcon({ size }) {
  return h(
    Icon,
    { size },
    h("path", { d: "M2.2 4.5A1.2 1.2 0 0 1 3.4 3.3h2.8l1.2 1.3h5.1a1.2 1.2 0 0 1 1.2 1.2v6.1a1.2 1.2 0 0 1-1.2 1.2H3.4a1.2 1.2 0 0 1-1.2-1.2z" }),
    h("path", { d: "M6.2 9h5.2m-1.4-1.4L11.4 9l-1.4 1.4" })
  );
}
function FloatIcon({ size }) {
  return h(
    Icon,
    { size },
    h("rect", { x: 2.5, y: 2.5, width: 7.5, height: 7.5, rx: 1 }),
    h("rect", { x: 6, y: 6, width: 7.5, height: 7.5, rx: 1 })
  );
}
function FolderPlusIcon({ size }) {
  return h(
    Icon,
    { size },
    h("path", { d: "M2 4.5A1.5 1.5 0 0 1 3.5 3h2.6l1.4 1.6h5A1.5 1.5 0 0 1 14 6.1v6.4A1.5 1.5 0 0 1 12.5 14h-9A1.5 1.5 0 0 1 2 12.5z" }),
    h("path", { d: "M8 7.5v4M6 9.5h4" })
  );
}
function CollapseIcon({ size }) {
  return h(
    Icon,
    { size },
    h("path", { d: "m4 10 4-4 4 4" }),
    h("path", { d: "M4 3h8" })
  );
}
function TrashIcon({ size }) {
  return h(
    Icon,
    { size },
    h("path", { d: "M3 4.5h10M6 4.5V3h4v1.5M4.6 4.5l.5 9h5.8l.5-9M6.6 7v4M9.4 7v4" })
  );
}
function CloseIcon({ size }) {
  return h(Icon, { size }, h("path", { d: "M4 4l8 8M12 4l-8 8" }));
}
function ReplaceIcon({ size }) {
  return h(
    Icon,
    { size },
    h("path", { d: "M3 5.5h8M8.5 3 11 5.5 8.5 8" }),
    h("path", { d: "M13 10.5H5M7.5 8 5 10.5 7.5 13" })
  );
}
function BranchIcon({ size }) {
  return h(
    Icon,
    { size },
    h("circle", { cx: 4.5, cy: 3.5, r: 1.6 }),
    h("circle", { cx: 4.5, cy: 12.5, r: 1.6 }),
    h("circle", { cx: 11.5, cy: 6, r: 1.6 }),
    h("path", { d: "M4.5 5.1v5.8M4.5 7.3c0-1.7 1.3-2.9 3.1-2.9h2.3" })
  );
}
function GlobeIcon({ size }) {
  return h(
    Icon,
    { size },
    h("circle", { cx: 8, cy: 8, r: 5.8 }),
    h("path", { d: "M2.4 8h11.2M8 2.2c1.5 1.6 2.2 3.6 2.2 5.8S9.5 12.2 8 13.8M8 2.2C6.5 3.8 5.8 5.8 5.8 8S6.5 12.2 8 13.8" })
  );
}
function NetworkIcon({ size }) {
  return h(
    Icon,
    { size },
    h("circle", { cx: 8, cy: 3.2, r: 1.5 }),
    h("circle", { cx: 3.5, cy: 12.3, r: 1.5 }),
    h("circle", { cx: 12.5, cy: 12.3, r: 1.5 }),
    h("path", { d: "M7.2 4.6 4.3 10.8M8.8 4.6l2.9 6.2M5 12.3h6" })
  );
}
function CloudDownloadIcon({ size }) {
  return h(
    Icon,
    { size },
    h("path", { d: "M4.7 10.2A3 3 0 0 1 5 4.3a4.1 4.1 0 0 1 7.8 1.2 2.6 2.6 0 0 1 .7 5.1" }),
    h("path", { d: "M8 7.2v6M5.6 10.8 8 13.2l2.4-2.4" })
  );
}
function RefreshIcon({ size }) {
  return h(
    Icon,
    { size },
    h("path", { d: "M13.2 5.2A5.4 5.4 0 1 0 13.5 9" }),
    h("path", { d: "M13.4 2.4v3h-3" })
  );
}
function CheckIcon({ size }) {
  return h(Icon, { size }, h("path", { d: "m3.2 8.4 3 3 6.6-6.8" }));
}
function MoreIcon({ size }) {
  return h(
    Icon,
    { size },
    h("circle", { cx: 3.2, cy: 8, r: 0.9, fill: "currentColor", stroke: "none" }),
    h("circle", { cx: 8, cy: 8, r: 0.9, fill: "currentColor", stroke: "none" }),
    h("circle", { cx: 12.8, cy: 8, r: 0.9, fill: "currentColor", stroke: "none" })
  );
}
function ChevronDownIcon({ size }) {
  return h(Icon, { size }, h("path", { d: "m4 6 4 4 4-4" }));
}
function ChevronRightIcon({ size }) {
  return h(Icon, { size }, h("path", { d: "m6 4 4 4-4 4" }));
}

// src/client/components/primitives.jsx
var import_dsh_client_ui_primitives2 = require("@deepseek-ai/dsh-client-ui-primitives");
function Spinner({ label }) {
  return h(
    "span",
    { className: "drw-spinner-wrap", role: "status" },
    h("span", { className: "drw-spinner", "aria-hidden": "true" }),
    label ? h("span", null, label) : null
  );
}
function Button2({ variant = "secondary", size = "md", busy = false, children, ...rest }) {
  return h("button", {
    ...rest,
    type: rest.type ?? "button",
    className: `drw-btn drw-btn-${variant} drw-btn-${size}${rest.className ? ` ${rest.className}` : ""}`,
    disabled: rest.disabled || busy
  }, busy ? h(Spinner) : null, children);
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
function Input2(props) {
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
function Modal2({ open, title, description, closeLabel = "Close", onClose, children, footer, width = "md", tone, className = "" }) {
  return h(import_dsh_client_ui_primitives2.Modal, {
    open,
    title,
    description,
    closeLabel,
    onClose,
    footer,
    tone,
    className: `drw-native-modal drw-native-modal-${width} ${className}`.trim(),
    contentClassName: "drw-native-dialog-content"
  }, children === void 0 ? void 0 : h("div", { className: "drw-native-dialog-body" }, children));
}

// src/client/styles/01-foundation.css
var foundation_default = '/* Design tokens, dialog shell, controls, layout, and settings containers. */\n\n/* Remote workspaces \u2014 one small design layer over DSH theme tokens.\n   Spacing uses a 4px scale; cards and controls share the same rhythm. */\n\n.drw-native-modal, .drw-settings {\n  --drw-space-1: 4px;\n  --drw-space-2: 8px;\n  --drw-space-3: 12px;\n  --drw-space-4: 16px;\n  --drw-space-5: 20px;\n  --drw-space-6: 24px;\n  --drw-radius-sm: 6px;\n  --drw-radius-md: 10px;\n  --drw-radius-lg: 14px;\n  font-size: 13px;\n  line-height: 1.45;\n  color: var(--dsw-alias-label-primary);\n}\n\n.drw-dialog-body {\n  flex: 1 1 auto;\n  min-height: 0;\n  overflow: auto;\n  padding: var(--drw-space-2) var(--drw-space-6) var(--drw-space-5);\n  display: flex;\n  flex-direction: column;\n  gap: var(--drw-space-4);\n}\n\n.drw-tabs {\n  display: flex;\n  gap: var(--drw-space-2);\n  padding: 0 var(--drw-space-6);\n  border-bottom: 1px solid var(--dsw-alias-border-l1);\n}\n\n.drw-tab {\n  appearance: none;\n  border: 0;\n  border-bottom: 2px solid transparent;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  padding: var(--drw-space-2) var(--drw-space-1) 10px;\n  margin-bottom: -1px;\n  font-size: 13px;\n  cursor: pointer;\n}\n\n.drw-tab:hover { color: var(--dsw-alias-label-primary); }\n.drw-tab[aria-selected="true"] {\n  color: var(--dsw-alias-label-primary);\n  border-bottom-color: var(--dsw-alias-brand-primary);\n  font-weight: 600;\n}\n\n/* Controls */\n.drw-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: var(--drw-space-2);\n  min-height: 30px;\n  padding: 0 var(--drw-space-3);\n  border: 0.5px solid var(--dsw-alias-border-l2);\n  border-radius: var(--drw-radius-sm);\n  background: var(--dsw-alias-button-elevated-fill, var(--dsw-alias-bg-layer-2));\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 13px;\n  cursor: pointer;\n  white-space: nowrap;\n}\n\n.drw-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }\n.drw-btn:disabled { opacity: .5; cursor: default; }\n.drw-btn-sm { min-height: 26px; padding: 0 var(--drw-space-2); font-size: 12px; }\n.drw-btn-primary { border-color: transparent; background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-brand-primary)); color: var(--dsw-alias-label-on-color, #fff); font-weight: 600; }\n.drw-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover, var(--dsw-alias-brand-primary)); }\n.drw-btn-ghost { border-color: transparent; background: transparent; color: var(--dsw-alias-label-secondary); }\n.drw-btn-ghost:hover:not(:disabled) { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-interactive-bg-hover); }\n.drw-btn-danger { color: var(--dsw-alias-state-error-primary); }\n.drw-btn-danger:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover-danger, var(--dsw-alias-interactive-bg-hover)); }\n\n.drw-icon-button {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 28px;\n  height: 28px;\n  border: 0;\n  border-radius: var(--drw-radius-sm);\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  cursor: pointer;\n  font-size: 16px;\n}\n.drw-icon-button:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n\n.drw-input {\n  width: 100%;\n  box-sizing: border-box;\n  min-height: 32px;\n  padding: 0 var(--drw-space-2);\n  border: 0.5px solid var(--dsw-alias-border-l2);\n  border-radius: var(--drw-radius-sm);\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 13px;\n  outline: none;\n}\n\n.drw-input:focus {\n  border-color: var(--dsw-alias-border-selected, var(--dsw-alias-brand-primary));\n  box-shadow: 0 0 0 2px var(--dsw-alias-appearance-selected-fill, transparent);\n}\n\n.drw-select { padding-right: var(--drw-space-4); }\n\n.drw-field {\n  display: flex;\n  flex-direction: column;\n  gap: var(--drw-space-1);\n  min-width: 0;\n}\n\n.drw-field-label {\n  color: var(--dsw-alias-label-secondary);\n  font-size: 12px;\n  font-weight: 500;\n}\n\n.drw-field-hint { color: var(--dsw-alias-label-tertiary); font-size: 11px; line-height: 1.4; }\n.drw-field-error { color: var(--dsw-alias-state-error-primary); font-size: 11px; }\n\n.drw-check {\n  display: flex;\n  align-items: flex-start;\n  gap: var(--drw-space-2);\n  cursor: pointer;\n}\n\n.drw-check input { margin: 2px 0 0; width: 15px; height: 15px; accent-color: var(--dsw-alias-brand-primary); }\n.drw-check-copy { display: flex; flex-direction: column; gap: 2px; }\n.drw-check-label { font-size: 13px; }\n\n/* Layout */\n\n.drw-row { display: flex; align-items: center; gap: var(--drw-space-2); min-width: 0; }\n\n.drw-grow { flex: 1 1 auto; min-width: 0; }\n.drw-edit-spacer { flex: 1 1 auto; min-width: 0; }\n.drw-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: var(--drw-space-3); }\n.drw-span-2 { grid-column: 1 / -1; }\n\n.drw-section {\n  display: flex;\n  flex-direction: column;\n  gap: var(--drw-space-3);\n  padding: var(--drw-space-4);\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: var(--drw-radius-md);\n  background: var(--dsw-alias-bg-layer-1);\n}\n\n.drw-section-head {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: var(--drw-space-3);\n}\n\n.drw-section-copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; }\n.drw-section-title { margin: 0; font-size: 14px; font-weight: 600; }\n.drw-section-description { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; }\n.drw-section-actions { display: flex; align-items: center; gap: var(--drw-space-2); flex-shrink: 0; }\n\n.drw-callout {\n  display: flex;\n  flex-direction: column;\n  gap: var(--drw-space-1);\n  padding: var(--drw-space-2) var(--drw-space-3);\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: var(--drw-radius-sm);\n  background: var(--dsw-alias-bg-layer-2);\n  font-size: 12px;\n}\n.drw-callout-error { border-color: var(--dsw-alias-state-error-primary); color: var(--dsw-alias-state-error-primary); }\n.drw-callout-success { border-color: var(--dsw-alias-state-success-primary); color: var(--dsw-alias-state-success-primary); }\n.drw-callout-title { font-weight: 600; }\n.drw-callout-body { color: inherit; white-space: pre-wrap; word-break: break-word; }\n\n.drw-empty {\n  padding: var(--drw-space-5) var(--drw-space-3);\n  text-align: center;\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 12px;\n  border: 1px dashed var(--dsw-alias-border-l2);\n  border-radius: var(--drw-radius-md);\n}\n\n.drw-list {\n  display: flex;\n  flex-direction: column;\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: var(--drw-radius-md);\n  overflow: hidden;\n  max-height: 280px;\n  overflow-y: auto;\n  background: var(--dsw-alias-bg-layer-1);\n}\n\n.drw-list-item {\n  display: flex;\n  align-items: center;\n  gap: var(--drw-space-2);\n  width: 100%;\n  box-sizing: border-box;\n  border: 0;\n  background: transparent;\n  color: var(--dsw-alias-label-primary);\n  text-align: left;\n  padding: 7px 10px;\n  font: inherit;\n  font-size: 13px;\n  cursor: pointer;\n}\n.drw-list-item:hover { background: var(--dsw-alias-interactive-bg-hover); }\n.drw-list-item + .drw-list-item { border-top: 1px solid var(--dsw-alias-border-l1); }\n.drw-list-item[data-hidden="true"] { color: var(--dsw-alias-label-tertiary); }\n.drw-list-icon { width: 16px; text-align: center; flex-shrink: 0; }\n\n.drw-crumbs { display: flex; flex-wrap: wrap; align-items: center; gap: 2px; color: var(--dsw-alias-label-tertiary); font-size: 12px; }\n.drw-crumb { border: 0; background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer; padding: 1px 3px; border-radius: var(--drw-radius-sm); font-size: 12px; }\n.drw-crumb:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n\n.drw-note { color: var(--dsw-alias-label-tertiary); font-size: 12px; line-height: 1.5; }\n\n.drw-mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; word-break: break-all; }\n.drw-code { display: inline-block; max-width: 100%; padding: 1px 5px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 5px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 11px; word-break: break-all; }\n\n.drw-connection {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: var(--drw-space-3);\n  padding: var(--drw-space-3);\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: var(--drw-radius-md);\n  background: var(--dsw-alias-bg-layer-1);\n}\n.drw-connection + .drw-connection { margin-top: var(--drw-space-2); }\n.drw-connection-main { display: flex; flex-direction: column; gap: 3px; min-width: 0; }\n.drw-connection-title { font-weight: 600; }\n.drw-connection-meta { color: var(--dsw-alias-label-tertiary); font-size: 12px; word-break: break-all; }\n.drw-connection-actions { display: flex; align-items: center; gap: var(--drw-space-1); flex-shrink: 0; }\n.drw-connection-status { font-size: 12px; color: var(--dsw-alias-label-tertiary); margin-top: var(--drw-space-1); }\n.drw-connection-status[data-kind="success"] { color: var(--dsw-alias-state-success-primary); }\n.drw-connection-status[data-kind="error"] { color: var(--dsw-alias-state-error-primary); }\n\n.drw-workspace {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: var(--drw-space-3);\n  padding: var(--drw-space-3);\n  border: 1px solid var(--dsw-alias-border-l1);\n  border-radius: var(--drw-radius-md);\n  background: var(--dsw-alias-bg-layer-1);\n}\n.drw-workspace + .drw-workspace { margin-top: var(--drw-space-2); }\n.drw-workspace-main { display: flex; flex-direction: column; gap: 4px; min-width: 0; flex: 1 1 auto; }\n.drw-workspace-title { font-weight: 600; }\n.drw-workspace-meta { color: var(--dsw-alias-label-tertiary); font-size: 12px; word-break: break-all; }\n.drw-workspace-actions { display: flex; gap: var(--drw-space-1); flex-shrink: 0; }\n\n.drw-spinner-wrap { display: inline-flex; align-items: center; gap: var(--drw-space-2); color: var(--dsw-alias-label-tertiary); }\n.drw-spinner { width: 12px; height: 12px; border-radius: 50%; border: 2px solid var(--dsw-alias-border-l3); border-top-color: var(--dsw-alias-brand-primary); animation: drw-spin .8s linear infinite; display: inline-block; }\n@keyframes drw-spin { to { transform: rotate(360deg); } }\n\n\n/* DSH-native Modal adapter: the primitive owns the mask, focus, and Escape;\n   these rules only size the card and make our existing dialog bodies fit. */\n.drw-native-modal { max-height: min(86vh, 900px); }\n.drw-native-modal.drw-native-modal-sm { width: min(440px, calc(100vw - 32px)); }\n.drw-native-modal.drw-native-modal-md { width: min(560px, calc(100vw - 32px)); }\n.drw-native-modal.drw-native-modal-lg { width: min(780px, calc(100vw - 32px)); max-height: min(86vh, 900px); }\n.drw-native-dialog-content { min-height: 0; overflow: auto; }\n.drw-native-dialog-body { display: flex; flex-direction: column; gap: var(--drw-space-3); min-width: 0; }\n.drw-workspace-dialog .drw-native-dialog-body { min-height: 360px; }\n.drw-native-modal .drw-dialog-body { padding: 0; overflow: visible; display: flex; flex-direction: column; gap: var(--drw-space-4); }\n.drw-native-modal .drw-tabs { padding: 0; }\n.drw-native-dialog-footer { display: flex; align-items: center; justify-content: space-between; gap: var(--drw-space-3); width: 100%; }\n.drw-native-dialog-field { display: flex; flex-direction: column; gap: var(--drw-space-1); }\n.drw-native-dialog-field > span:first-child { color: var(--dsw-alias-label-secondary); font-size: 12px; font-weight: 500; }\n\n/* Settings page */\n.drw-settings {\n  display: flex;\n  flex-direction: column;\n  gap: var(--drw-space-5);\n  max-width: 820px;\n  padding: var(--drw-space-2) 0 var(--drw-space-6);\n}\n.drw-settings-head { display: flex; flex-direction: column; gap: var(--drw-space-1); }\n.drw-settings-title { margin: 0; font-size: 18px; font-weight: 650; }\n.drw-settings-description { margin: 0; color: var(--dsw-alias-label-tertiary); font-size: 12px; }\n\n.drw-divider { border: 0; border-top: 1px solid var(--dsw-alias-border-l1); margin: 0; }\n\n@media (max-width: 640px) {\n  .drw-grid-2 { grid-template-columns: 1fr; }\n  .drw-dialog-body, .drw-tabs { padding-left: var(--drw-space-4); padding-right: var(--drw-space-4); }\n}\n';

// src/client/styles/02-editor.css
var editor_default = "/* Monaco host, workspace tree, commit-row basics, and ref badges. */\n\n/* Remote Git branch switcher and right-sidebar editor. */\n\n.drw-mini-btn { height: 28px; min-width: 28px; padding: 0 8px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: var(--dsw-radius-sm); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; cursor: pointer; }\n.drw-mini-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.drw-mini-btn:disabled { opacity: .45; cursor: default; }\n\n.drw-edit-panel { display: flex; flex-direction: column; min-width: 0; min-height: 0; height: 100%; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font-size: 12px; }\n\n.drw-edit-error { padding: 6px 10px; color: var(--dsw-alias-label-error); background: var(--dsw-alias-bg-error); font-size: 11px; white-space: pre-wrap; }\n.drw-edit-body { display: flex; min-height: 0; flex: 1; }\n\n.drw-editor-pane { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; }\n.drw-editor-path { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 6px 8px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); color: var(--dsw-alias-label-tertiary); font-size: 10px; }\n\n.drw-edit-empty { padding: 24px 12px; color: var(--dsw-alias-label-tertiary); font-size: 12px; text-align: center; }\n\n.drw-convert-direction { display: flex; align-items: center; min-height: 30px; padding: 0 2px; color: var(--dsw-alias-label-primary); font-size: 12px; }\n\n/* Monaco-backed workspace files page. */\n.drw-monaco-wrap { position: relative; display: flex; flex: 1; min-width: 0; min-height: 0; flex-direction: column; }\n.drw-monaco-host { flex: 1; min-height: 0; width: 100%; }\n.drw-monaco-loading { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-tertiary); font-size: 12px; }\n.drw-monaco-wrap .monaco-editor { background: transparent !important; }\n\n/* Keep the workspace files page a strict two-column editor: fixed, scrollable tree + Monaco. */\n.drw-edit-body { display: grid; grid-template-columns: minmax(150px, 210px) minmax(0, 1fr); min-height: 0; flex: 1; overflow: hidden; }\n\n.drw-editor-pane { position: relative; min-width: 0; min-height: 0; display: flex; flex-direction: column; flex: none; overflow: hidden; }\n.drw-editor-path { flex: none; }\n\n/* The commit graph is a grid, never an inline pre that can widen the panel. */\n\n/* Branch chip lives in the composer tool row, beside the permission chip. */\n\n.drw-editor-empty-overlay { position: absolute; inset: 34px 0 0 0; display: flex; align-items: center; justify-content: center; pointer-events: none; color: var(--dsw-alias-label-tertiary); font-size: 12px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 55%, transparent); }\n\n/* VS Code-like workspace tree. */\n.drw-tree { min-width: 0; min-height: 0; overflow: auto; padding: 2px 4px 8px; font-size: 12px; color: var(--dsw-alias-label-secondary); user-select: none; }\n.drw-tree-root { display: flex; align-items: center; gap: 5px; height: 28px; padding: 0 5px 2px; color: var(--dsw-alias-label-tertiary); font-size: 12px; font-weight: 600; letter-spacing: .01em; overflow: hidden; }\n.drw-tree-root-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.drw-tree-root-icon { color: var(--dsw-alias-label-tertiary); font-size: 13px; }\n.drw-tree-row { display: flex; align-items: center; gap: 4px; width: 100%; height: 26px; min-width: 0; border: 0; border-radius: 4px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 13px; text-align: left; cursor: pointer; white-space: nowrap; }\n.drw-tree-row:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.drw-tree-row.is-active { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); color: var(--dsw-alias-label-primary); box-shadow: inset 2px 0 0 var(--dsw-alias-brand-primary); }\n.drw-tree-chevron { width: 12px; flex: none; text-align: center; color: var(--dsw-alias-label-tertiary); font-size: 15px; line-height: 1; transform: rotate(0deg); transition: transform .1s ease; }\n.drw-tree-chevron.is-open { transform: rotate(90deg); }\n.drw-tree-chevron.is-empty { visibility: hidden; }\n.drw-tree-icon { display: inline-flex; align-items: center; justify-content: center; width: 16px; flex: none; }\n.drw-tree-icon.is-folder { color: var(--dsw-alias-label-tertiary); }\n.drw-tree-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.drw-tree-loading { margin-left: auto; padding-right: 4px; color: var(--dsw-alias-label-tertiary); }\n.drw-tree-empty { padding: 12px 8px; color: var(--dsw-alias-label-tertiary); font-size: 11px; }\n.drw-tree-error { padding: 8px; color: var(--dsw-alias-label-error); font-size: 11px; white-space: pre-wrap; }\n\n/* vscode-git-graph-style DAG. */\n\n.drw-commit-svg { position: absolute; left: 0; top: 0; pointer-events: none; }\n.drw-commit-row { position: relative; display: flex; align-items: center; gap: 10px; height: 26px; box-sizing: border-box; border-bottom: 0.5px solid color-mix(in srgb, var(--dsw-alias-border-l3) 55%, transparent); min-width: 0; }\n.drw-commit-row:hover { background: var(--dsw-alias-interactive-bg-hover); }\n\n.drw-commit-hash { flex: none; color: var(--dsw-alias-label-tertiary); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 10px; }\n.drw-commit-subject { flex: 1 1 auto; min-width: 8ch; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-primary); font-size: 12px; }\n\n.drw-ref { flex: none; max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 3px; padding: 0 4px; font-size: 9px; line-height: 15px; color: var(--dsw-alias-label-secondary); background: var(--dsw-alias-bg-layer-2); }\n\n.drw-ref-tag { color: var(--dsw-alias-state-warn-primary, #b7791f); }\n.drw-ref-remote { color: var(--dsw-alias-label-tertiary); }\n";

// src/client/styles/03-preview.css
var preview_default = "/* Read-only image, PDF, media, binary, and hex previews. */\n\n/* Read-only previews for images, PDF, media and binary files. */\n.drw-preview-image { position: relative; flex: 1; width: 100%; min-width: 0; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; padding: 16px; overflow: hidden; background-color: var(--dsw-alias-bg-layer-2); background-image: linear-gradient(45deg, color-mix(in srgb, var(--dsw-alias-border-l2) 30%, transparent) 25%, transparent 25%), linear-gradient(-45deg, color-mix(in srgb, var(--dsw-alias-border-l2) 30%, transparent) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, color-mix(in srgb, var(--dsw-alias-border-l2) 30%, transparent) 75%), linear-gradient(-45deg, transparent 75%, color-mix(in srgb, var(--dsw-alias-border-l2) 30%, transparent) 75%); background-size: 16px 16px; background-position: 0 0, 0 8px, 8px -8px, -8px 0; }\n.drw-preview-image img { max-width: 100%; max-height: calc(100% - 28px); object-fit: contain; box-shadow: var(--dsw-elevation-prominent); }\n.drw-preview-caption { color: var(--dsw-alias-label-tertiary); font-size: 11px; text-align: center; }\n.drw-preview-pdf { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; }\n.drw-preview-pdf iframe { flex: 1; width: 100%; min-height: 300px; border: 0; background: #fff; }\n.drw-preview-download { position: absolute; right: 10px; bottom: 10px; padding: 4px 8px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 4px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 11px; text-decoration: none; }\n.drw-preview-download:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-interactive-bg-hover); }\n.drw-preview-media { flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 20px; overflow: auto; }\n.drw-preview-media video { max-width: 100%; max-height: calc(100% - 36px); background: #000; }\n.drw-preview-media.is-audio { justify-content: center; }\n.drw-preview-media audio { width: min(520px, 90%); }\n.drw-preview-binary { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 24px; color: var(--dsw-alias-label-secondary); }\n.drw-preview-icon { display: flex; align-items: center; justify-content: center; width: 54px; height: 54px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; color: var(--dsw-alias-label-tertiary); font-size: 26px; }\n.drw-preview-title { color: var(--dsw-alias-label-primary); font-size: 13px; }\n.drw-preview-binary .drw-preview-download { position: static; margin-top: 4px; }\n";

// src/client/styles/04-search.css
var search_default = "/* Breadcrumb, workspace search, and the search/git toolbar. */\n\n/* Breadcrumb, search and standalone graph tab. */\n.drw-breadcrumbs { display: flex; align-items: center; justify-content: flex-start; gap: 1px; min-width: 0; flex: 1; overflow: visible; }\n.drw-crumb-item { display: inline-flex; align-items: center; min-width: 0; flex: 0 0 auto; }\n.drw-crumb-item.is-file { flex: 0 1 auto; }\n.drw-crumb { max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border: 0; border-radius: 3px; padding: 2px 3px; background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 11px; cursor: pointer; }\n.drw-crumb:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.drw-crumb.is-file { color: var(--dsw-alias-label-primary); cursor: default; }\n.drw-crumb-item.is-file .drw-crumb { max-width: 100%; }\n.drw-crumb-collapse { color: var(--dsw-alias-label-tertiary); padding: 2px 5px; }\n.drw-breadcrumb-measure { position: absolute; top: 0; left: -10000px; display: flex; align-items: center; gap: 1px; visibility: hidden; pointer-events: none; white-space: nowrap; }\n.drw-breadcrumb-measure-item { display: inline-flex; align-items: center; gap: 1px; flex: none; }\n.drw-crumb-sep { color: var(--dsw-alias-label-quaternary, var(--dsw-alias-label-tertiary)); padding: 0 1px; font-size: 11px; }\n.drw-git-tab { display: flex; flex-direction: column; flex: 1; min-height: 0; overflow: hidden; }\n.drw-git-toolbar { display: flex; align-items: center; gap: 6px; flex: none; padding: 5px 6px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); overflow: hidden; }\n.drw-git-label { color: var(--dsw-alias-label-tertiary); font-size: 11px; white-space: nowrap; }\n.drw-git-check { display: inline-flex; align-items: center; gap: 4px; color: var(--dsw-alias-label-secondary); font-size: 11px; white-space: nowrap; }\n.drw-git-check input { margin: 0; }\n.drw-git-actions { display: flex; align-items: center; gap: 6px; flex: none; margin-left: auto; }\n\n.drw-search-panel { display: flex; flex-direction: column; flex: 1; min-height: 0; overflow: hidden; background: var(--dsw-alias-bg-layer-1); }\n\n.drw-search-input { flex: 1; min-width: 0; height: 28px; padding: 0 8px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 4px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; outline: none; }\n.drw-search-input:focus { border-color: var(--dsw-alias-brand-primary); }\n\n.drw-search-results { flex: 1; min-height: 0; overflow: auto; padding: 4px 4px 12px; }\n.drw-search-file { margin: 2px 0; }\n.drw-search-file-name { display: flex; align-items: center; gap: 4px; padding: 4px 6px; color: var(--dsw-alias-label-primary); font-size: 12px; font-weight: 600; }\n.drw-search-file-name span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-weight: 400; }\n.drw-search-match { display: flex; align-items: baseline; gap: 7px; width: 100%; padding: 3px 6px 3px 18px; border: 0; border-radius: 3px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; text-align: left; cursor: pointer; }\n.drw-search-match:hover { background: var(--dsw-alias-interactive-bg-hover); }\n.drw-search-line { flex: none; color: var(--dsw-alias-label-tertiary); font-family: ui-monospace, monospace; font-size: 11px; }\n.drw-search-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }\n.drw-search-empty { padding: 18px 10px; color: var(--dsw-alias-label-tertiary); font-size: 12px; text-align: center; }\n";

// src/client/styles/05-git.css
var git_default = "/* Commit graph table, expanded details, diff tab, and Monaco diff colors. */\n\n/* Reference-style graph table: rounded controls, fixed table header, branch pills. */\n.drw-git-toolbar { height: auto; min-height: 42px; box-sizing: border-box; flex-wrap: wrap; overflow: visible; row-gap: 4px; padding: 6px 10px; background: var(--dsw-alias-bg-layer-1); border-bottom: 0.5px solid var(--dsw-alias-border-l3); }\n.drw-graph-select { height: 28px; max-width: 190px; padding: 0 8px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 4px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; }\n.drw-graph-control { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; padding: 0; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 4px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font: inherit; font-size: 15px; line-height: 1; cursor: pointer; }\n.drw-graph-control:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.drw-graph-control:disabled { opacity: .5; cursor: default; }\n.drw-graph-search { display: flex; gap: 6px; padding: 6px 10px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); }\n.drw-graph-search .drw-search-input { height: 28px; border-radius: 4px; }\n.drw-graph-table { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; overflow: hidden; background: var(--dsw-alias-bg-layer-1); }\n.drw-graph-header { position: sticky; z-index: 2; top: 0; display: grid; align-items: center; height: 32px; box-sizing: border-box; padding: 0 10px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-size: 11px; font-weight: 600; }\n.drw-graph-header > span { padding: 0 6px; }\n.drw-graph-scroll { flex: 1; min-height: 0; overflow: auto; }\n.drw-graph-body { position: relative; width: 100%; }\n.drw-graph-body .drw-commit-svg { position: absolute; left: 0; top: 0; pointer-events: none; }\n.drw-graph-body .drw-commit-row { display: grid; align-items: center; height: 30px; box-sizing: border-box; padding: 0 10px; border-bottom: 0.5px solid color-mix(in srgb, var(--dsw-alias-border-l3) 65%, transparent); color: var(--dsw-alias-label-secondary); }\n.drw-graph-body .drw-commit-row:hover { background: var(--dsw-alias-interactive-bg-hover); }\n.drw-commit-graph-cell { align-self: stretch; }\n.drw-commit-desc { display: flex; align-items: center; gap: 5px; min-width: 0; overflow: hidden; padding: 0 6px; }\n.drw-commit-desc .drw-ref { flex: none; }\n.drw-commit-subject { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-primary); font-size: 12px; }\n.drw-commit-date, .drw-commit-author, .drw-commit-hash { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding: 0 6px; color: var(--dsw-alias-label-secondary); font-size: 11px; }\n.drw-commit-hash { color: var(--dsw-alias-label-tertiary); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }\n.drw-ref { display: inline-flex; align-items: center; gap: 3px; height: 18px; max-width: 150px; padding: 0 5px; border: 1px solid transparent; border-radius: 4px; font-size: 10px; line-height: 16px; font-weight: 500; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }\n.drw-ref-icon { font-size: 10px; line-height: 1; }\n.drw-ref-branch.is-head { font-weight: 700; }\n.drw-ref-remote { color: var(--dsw-alias-label-secondary); background: transparent; border-color: var(--dsw-alias-border-l2); }\n.drw-ref-more { flex: none; color: var(--dsw-alias-label-tertiary); background: transparent; border-color: var(--dsw-alias-border-l2); }\n\n/* Inline expanded commit details. */\n.drw-graph-body .drw-commit-row { cursor: pointer; }\n.drw-graph-body .drw-commit-row.is-expanded { background: var(--dsw-alias-interactive-bg-hover); }\n.drw-commit-detail { position: relative; display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 14px; height: 238px; box-sizing: border-box; padding: 12px 18px 12px 24px; border-bottom: 1px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-2); overflow: hidden; }\n.drw-commit-detail-main { min-width: 0; min-height: 0; overflow: auto; padding-right: 4px; }\n.drw-commit-detail-meta dl { display: grid; grid-template-columns: 70px minmax(0, 1fr); gap: 4px 8px; margin: 0; color: var(--dsw-alias-label-secondary); font-size: 11px; }\n.drw-commit-detail-meta dt { color: var(--dsw-alias-label-primary); font-weight: 600; }\n.drw-commit-detail-meta dd { min-width: 0; margin: 0; overflow-wrap: anywhere; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }\n.drw-detail-message { white-space: pre-wrap; font-family: inherit !important; color: var(--dsw-alias-label-primary); }\n.drw-detail-link { display: inline; border: 0; padding: 0 4px 0 0; background: transparent; color: var(--dsw-alias-brand-primary); font: inherit; font-size: 11px; text-decoration: underline; cursor: pointer; }\n.drw-detail-files-title { padding: 0 0 6px; color: var(--dsw-alias-label-primary); font-size: 11px; font-weight: 600; }\n.drw-commit-detail-files { min-width: 0; min-height: 0; overflow: auto; border-left: 0.5px solid var(--dsw-alias-border-l3); padding-left: 14px; }\n\n.drw-detail-status { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; flex: none; border-radius: 3px; background: var(--dsw-alias-bg-layer-3); color: var(--dsw-alias-label-tertiary); font-size: 9px; font-weight: 700; }\n.drw-detail-status.is-a { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent); }\n.drw-detail-status.is-d { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 14%, transparent); }\n.drw-detail-status.is-r { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent); }\n.drw-detail-counts { display: inline-flex; gap: 5px; flex: none; margin-left: auto; font-size: 10px; }\n.drw-detail-counts .is-add { color: var(--dsw-alias-state-success-primary); }\n.drw-detail-counts .is-del { color: var(--dsw-alias-state-error-primary); }\n.drw-detail-close { position: absolute; top: 6px; right: 8px; width: 24px; height: 24px; padding: 0; border: 0; border-radius: 4px; background: transparent; color: var(--dsw-alias-label-tertiary); font-size: 17px; line-height: 1; cursor: pointer; }\n.drw-detail-close:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n\n/* Full-width commit rows (the header already spanned the table). */\n.drw-graph-body .drw-commit-row { width: 100%; }\n.drw-commit-detail { width: 100%; }\n\n/* Changed-file tree. */\n.drw-detail-files-title { display: flex; align-items: center; gap: 4px; }\n.drw-detail-tree-row { display: flex; align-items: center; gap: 4px; width: 100%; min-width: 0; height: 22px; border: 0; border-radius: 3px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 11px; text-align: left; white-space: nowrap; cursor: pointer; }\n.drw-detail-tree-row:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }\n.drw-detail-tree-row.is-dir { color: var(--dsw-alias-label-primary); }\n.drw-detail-tree-icon { width: 13px; flex: none; color: var(--dsw-alias-label-tertiary); font-size: 11px; text-align: center; }\n.drw-detail-tree-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; }\n.drw-detail-tree-row .drw-detail-status { margin-left: auto; }\n.drw-detail-tree-row .drw-detail-counts { margin-left: 0; }\n\n/* Commit diff tab. */\n.drw-diff-panel { display: flex; flex-direction: column; flex: 1; min-width: 0; min-height: 0; overflow: hidden; }\n.drw-diff-header { display: flex; align-items: center; gap: 8px; flex: none; height: 34px; padding: 0 10px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-1); font-size: 11px; }\n.drw-diff-file { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-primary); }\n.drw-diff-hash { flex: none; color: var(--dsw-alias-label-tertiary); font-family: ui-monospace, monospace; }\n.drw-diff-label { flex: none; margin-left: auto; color: var(--dsw-alias-label-tertiary); }\n.drw-diff-wrap { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; }\n.drw-diff-host { flex: 1; min-height: 0; width: 100%; }\n.drw-mini-btn.is-on { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); }\n.drw-diff-panel { height: 100%; min-height: 100%; }\n.drw-diff-wrap { flex: 1; height: 100%; }\n.drw-diff-host { position: relative; flex: 1; height: 100%; min-height: 0; }\n.drw-diff-host .monaco-diff-editor,\n.drw-diff-host .monaco-editor { height: 100% !important; }\n\n/* Monaco's vendored build ships the diff color variables but not the line\n   background rules; apply them explicitly so added/deleted rows are visible. */\n.monaco-diff-editor .line-insert {\n  background-color: var(--vscode-diffEditor-insertedLineBackground, #d7f5dd) !important;\n}\n.monaco-diff-editor .line-delete {\n  background-color: var(--vscode-diffEditor-removedLineBackground, #ffd7d5) !important;\n}\n.monaco-diff-editor .char-insert {\n  background-color: var(--vscode-diffEditor-insertedTextBackground, rgba(46, 160, 67, .25)) !important;\n}\n.monaco-diff-editor .char-delete {\n  background-color: var(--vscode-diffEditor-removedTextBackground, rgba(248, 81, 73, .25)) !important;\n}.monaco-diff-editor .insert-sign { color: #218838 !important; }\n.monaco-diff-editor .delete-sign { color: #c82333 !important; }\n\n.monaco-diff-editor .line-numbers,\n.monaco-diff-editor .margin {\n  background-color: var(--vscode-editor-background) !important;\n}\n";

// src/client/styles/06-tabs.css
var tabs_default = `/* Editor tab strip, file title, breadcrumb picker, and image controls. */

/* VS Code-like editor tab strip (replaces the old save toolbar). */
.drw-editor-tabs { display: flex; align-items: stretch; flex: none; height: 34px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-2); overflow: hidden; }
.drw-tab-strip { display: flex; align-items: stretch; flex: 1; min-width: 0; overflow-x: auto; overflow-y: hidden; }
.drw-editor-tab { display: inline-flex; align-items: center; gap: 5px; flex: none; max-width: 220px; padding: 0 6px 0 10px; border-right: 0.5px solid var(--dsw-alias-border-l3); color: var(--dsw-alias-label-secondary); font-size: 12px; cursor: pointer; background: transparent; }
.drw-editor-tab.is-active { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-1); box-shadow: inset 0 -2px 0 var(--dsw-alias-brand-primary); }
.drw-editor-tab:hover { background: var(--dsw-alias-interactive-bg-hover); }
.drw-editor-tab[draggable="true"] { cursor: grab; }
.drw-editor-tab[draggable="true"]:active { cursor: grabbing; }
.drw-editor-tab { position: relative; }
.drw-editor-tab.is-dragging { opacity: .45; }
.drw-editor-tab.is-drop-target::before { content: ''; position: absolute; left: 0; top: 4px; bottom: 4px; width: 2px; border-radius: 1px; background: var(--dsw-alias-brand-primary); }
.drw-tab-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.drw-tab-dirty { width: 6px; height: 6px; flex: none; border-radius: 50%; background: var(--dsw-alias-brand-primary); }
.drw-tab-close { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; padding: 0; border: 0; border-radius: 4px; background: transparent; color: var(--dsw-alias-label-tertiary); font-size: 15px; line-height: 1; cursor: pointer; }
.drw-tab-close:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.drw-tabs-empty { align-self: center; padding-left: 10px; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.drw-tab-actions { display: flex; align-items: center; gap: 2px; flex: none; padding: 0 4px; }
.drw-files-title { display: flex; align-items: center; gap: 4px; width: 100%; min-width: 0; box-sizing: border-box; padding-right: 20px; }
.drw-files-title-label { min-width: 0; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.drw-files-title-float,
.drw-files-title-collapse { display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px; flex: none; padding: 0; border: 0; border-radius: 4px; background: transparent; color: var(--dsw-alias-label-tertiary); cursor: pointer; opacity: .72; }
.drw-files-title-float { margin-left: auto; }
.drw-files-title-collapse.is-active { color: var(--dsw-alias-brand-primary); opacity: 1; background: var(--dsw-alias-interactive-bg-hover); }
.drw-files-title-float:hover,
.drw-files-title-collapse:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); opacity: 1; }
.drw-files-title-float:focus-visible,
.drw-files-title-collapse:focus-visible { outline: 1px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.drw-edit-busy { height: 0; overflow: hidden; }

/* Breadcrumb + level picker. */
.drw-breadcrumbs { position: relative; display: flex; align-items: center; gap: 1px; flex: none; height: 28px; box-sizing: border-box; padding: 0 6px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-1); overflow: visible; }
.drw-crumb-menu { position: absolute; top: calc(100% + 1px); z-index: 20; width: 280px; max-height: 330px; overflow: auto; padding: 4px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-layer-1); box-shadow: var(--dsw-elevation-prominent); }
.drw-crumb-menu-head { padding: 4px 6px 6px; color: var(--dsw-alias-label-tertiary); font-size: 10px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border-bottom: 0.5px solid var(--dsw-alias-border-l3); margin-bottom: 3px; }
.drw-crumb-entry { display: flex; align-items: center; gap: 5px; width: 100%; min-height: 24px; border: 0; border-radius: 3px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 11px; text-align: left; cursor: pointer; }
.drw-crumb-entry:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.drw-crumb-entry-icon { width: 12px; color: var(--dsw-alias-label-tertiary); font-size: 12px; }
.drw-crumb-empty, .drw-crumb-error { padding: 10px 6px; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.drw-crumb-error { color: var(--dsw-alias-label-error); }

/* Image zoom controls and hex preview. */
.drw-preview-image { position: relative; }
.drw-image-tools { position: absolute; z-index: 2; top: 8px; right: 8px; display: flex; align-items: center; gap: 3px; padding: 3px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 5px; background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 90%, transparent); }
.drw-image-zoom { min-width: 40px; text-align: center; color: var(--dsw-alias-label-secondary); font-size: 10px; }
.drw-image-stage { display: flex; align-items: stretch; justify-content: flex-start; flex: 1 1 0; width: 100%; min-width: 0; min-height: 0; overflow: auto; padding: 0; }
.drw-image-canvas { display: grid; place-items: center; flex: none; box-sizing: border-box; padding: 18px; }
.drw-image-canvas.is-fit { width: 100%; height: 100%; min-width: 0; min-height: 0; }
.drw-image-canvas.is-zoom { width: max-content; min-width: 100%; height: max-content; min-height: 100%; }
.drw-image-stage img { transition: transform .08s ease; transform-origin: center center; }
.drw-preview-actions { display: flex; align-items: center; gap: 8px; margin-top: 6px; }
.drw-preview-actions .drw-preview-download { position: static; }
.drw-hex-panel { display: flex; flex-direction: column; flex: 1; min-height: 0; background: var(--dsw-alias-bg-layer-1); }
.drw-hex-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px 8px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); color: var(--dsw-alias-label-secondary); font-size: 11px; }
.drw-hex-code { flex: 1; min-height: 0; margin: 0; padding: 10px; overflow: auto; color: var(--dsw-alias-label-secondary); font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11px; line-height: 1.55; white-space: pre; }
`;

// src/client/styles/07-workspace.css
var workspace_default = `/* Explorer/editor columns, left stack, help, search, SCM, branch menus, remotes. */

/* Explorer and the tabbed editor group are the two top-level columns. */
.drw-editor-column { display: flex; flex: 1 1 0; flex-direction: column; min-width: 0; width: 0; min-height: 0; overflow: hidden; }
.drw-editor-column > .drw-monaco-wrap, .drw-editor-column > .drw-preview-image, .drw-editor-column > .drw-preview-pdf, .drw-editor-column > .drw-preview-media, .drw-editor-column > .drw-preview-binary, .drw-editor-column > .drw-hex-panel { flex: 1; min-height: 0; }
.drw-editor-column > .drw-edit-empty { flex: 1; }
.drw-markdown-preview { flex: 1; min-height: 0; overflow: auto; padding: 18px 24px 40px; color: var(--dsw-alias-label-primary); font-size: 13px; line-height: 1.65; }
.drw-markdown-preview h1, .drw-markdown-preview h2, .drw-markdown-preview h3, .drw-markdown-preview h4, .drw-markdown-preview h5, .drw-markdown-preview h6 { margin: 18px 0 8px; line-height: 1.3; }
.drw-markdown-preview h1 { font-size: 1.6em; border-bottom: 0.5px solid var(--dsw-alias-border-l3); padding-bottom: 4px; }
.drw-markdown-preview h2 { font-size: 1.3em; }
.drw-markdown-preview p { margin: 8px 0; }
.drw-markdown-preview li { margin: 3px 0 3px 18px; }
.drw-markdown-preview pre { padding: 10px 12px; border-radius: 5px; background: var(--dsw-alias-bg-layer-2); overflow: auto; font-family: ui-monospace, monospace; font-size: 12px; }
.drw-markdown-preview code { font-family: ui-monospace, monospace; font-size: .92em; }

.drw-editor-tab .drw-tab-dirty { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; padding: 0; flex: none; border: 0; border-radius: 4px; background: transparent; color: var(--dsw-alias-brand-primary); font-size: 13px; cursor: pointer; }
.drw-editor-tab .drw-tab-dirty::before { content: '\u25CF'; font-size: 9px; }
.drw-editor-tab .drw-tab-dirty:hover::before { content: '\xD7'; font-size: 15px; }
.drw-editor-tab .drw-tab-dirty:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }

.drw-image-stage { cursor: grab; touch-action: none; user-select: none; }
.drw-image-stage.is-dragging { cursor: grabbing; }
.drw-image-stage img { display: block; flex: none; pointer-events: none; }

.drw-crumb-entry .drw-crumb-loading { margin-left: auto; color: var(--dsw-alias-label-tertiary); }
.drw-crumb-entry { padding-right: 6px; }
.drw-tree-row.is-drop-target, .drw-tree.is-drop-target { outline: 1px dashed var(--dsw-alias-brand-primary); outline-offset: -2px; background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); }
.drw-tree-row[draggable="true"] { cursor: grab; }
.drw-tree-row[draggable="true"]:active { cursor: grabbing; }

/* Left Explorer/Search/Source Control stack and resizers. */
.drw-edit-body { display: flex; min-height: 0; flex: 1; overflow: hidden; }
.drw-left { display: flex; flex-direction: column; flex: none; min-width: 0; min-height: 0; border-right: 0.5px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-1); }
.drw-left-section { display: flex; flex-direction: column; min-height: 0; flex: none; }
.drw-left-head { display: flex; align-items: center; gap: 4px; flex: none; width: 100%; height: 30px; padding: 0 7px; border: 0; border-bottom: 0.5px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; font-weight: 600; text-align: left; cursor: pointer; }
.drw-left-head:hover { background: var(--dsw-alias-interactive-bg-hover); }
.drw-left-chevron { display: inline-flex; align-items: center; justify-content: center; width: 14px; color: var(--dsw-alias-label-tertiary); font-size: 12px; }
.drw-left-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.drw-left-body { display: flex; flex-direction: column; flex: 1 1 0; min-height: 0; overflow: hidden; }
.drw-left-body > .drw-tree { flex: 1; min-height: 0; }
.drw-left-body > .drw-search-panel { flex: 1; min-height: 0; }
.drw-section-resizer { flex: none; height: 6px; cursor: row-resize; background: transparent; }
.drw-section-resizer:hover { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 28%, transparent); }
.drw-hresizer { flex: none; width: 5px; cursor: col-resize; background: transparent; }
.drw-hresizer:hover { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 28%, transparent); }
.drw-left-empty { padding: 12px 8px; color: var(--dsw-alias-label-tertiary); font-size: 11px; }
.drw-source-control { display: flex; flex-direction: column; flex: 1; min-height: 0; overflow: hidden; }

/* Empty workspace: shortcut help instead of a blank editor. */
.drw-help { flex: 1; min-height: 0; overflow: auto; padding: 34px 34px 50px; color: var(--dsw-alias-label-secondary); }
.drw-help-mark { display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 10px; color: var(--dsw-alias-label-tertiary); font-size: 24px; }
.drw-help h1 { margin: 14px 0 4px; color: var(--dsw-alias-label-primary); font-size: 18px; font-weight: 600; }
.drw-help-lead { margin: 0 0 20px; color: var(--dsw-alias-label-tertiary); font-size: 12px; }
.drw-help-table { display: flex; flex-direction: column; max-width: 540px; border-top: 0.5px solid var(--dsw-alias-border-l3); }
.drw-help-row { display: flex; align-items: center; gap: 14px; min-height: 34px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); font-size: 12px; }
.drw-help-row kbd { min-width: 150px; padding: 2px 6px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 4px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font-family: ui-monospace, monospace; font-size: 10px; }

.drw-left-head { display: flex; align-items: center; gap: 2px; flex: none; height: 30px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-2); }
.drw-left-head-main { display: flex; align-items: center; gap: 4px; flex: 1; min-width: 0; height: 100%; padding: 0 6px; border: 0; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; font-weight: 600; text-align: left; cursor: pointer; }
.drw-left-head:has(.drw-scm-branch) .drw-left-head-main { font-size: 12px; }
.drw-left-head-main:hover { background: var(--dsw-alias-interactive-bg-hover); }
.drw-left-head-actions { display: flex; align-items: center; gap: 2px; flex: none; padding-right: 4px; }
.drw-left-head-actions .drw-mini-btn { width: 24px; height: 24px; font-size: 12px; }

/* Search view styled like the reference: compact action row, inline flags, filters. */
.drw-search-panel { display: flex; flex-direction: column; flex: 1; min-height: 0; overflow: hidden; background: var(--dsw-alias-bg-layer-1); }

.drw-icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; padding: 0; border: 0; border-radius: 4px; background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 13px; line-height: 1; cursor: pointer; }
.drw-icon-btn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.drw-icon-btn:disabled { opacity: .4; cursor: default; }
.drw-icon-btn.is-on { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); }
.drw-search-field { position: relative; display: flex; align-items: center; padding: 3px 5px 0; }
.drw-search-field .drw-search-input { height: 26px; padding-right: 84px; border-radius: 6px; background: var(--dsw-alias-bg-layer-2); }
.drw-search-field.is-replace .drw-search-input { padding-right: 70px; }
.drw-search-inline-toggles { position: absolute; right: 9px; display: flex; align-items: center; gap: 1px; }
.drw-search-field.is-replace > .drw-toggle { position: absolute; right: 30px; }
.drw-search-field.is-replace > .drw-icon-btn { position: absolute; right: 8px; }
.drw-toggle { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; padding: 0; border: 0; border-radius: 4px; background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 10px; font-weight: 600; cursor: pointer; }
.drw-toggle:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.drw-toggle.is-on { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 15%, transparent); }
.drw-search-filter-block { display: flex; flex-direction: column; gap: 2px; padding: 4px 6px; }
.drw-search-filter-block label { color: var(--dsw-alias-label-secondary); font-size: 12px; }
.drw-search-filter-input { height: 26px; padding: 0 8px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 4px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; outline: none; }
.drw-search-filter-input:focus { border-color: var(--dsw-alias-brand-primary); }
.drw-search-file-name { display: flex; align-items: center; gap: 4px; width: 100%; padding: 4px 6px; border: 0; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; font-weight: 600; text-align: left; cursor: pointer; }
.drw-search-file-name span:nth-child(2) { flex: none; font-weight: 400; }
.drw-search-file-name span:last-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-weight: 400; }
.drw-search-results { flex: 1; min-height: 0; overflow: auto; padding: 2px 4px 12px; }

/* Keep the three left title bars on the same baseline. */
.drw-left-head, .drw-left-head-main { box-sizing: border-box; line-height: 1; }
.drw-left-head { padding-left: 1px; }
.drw-left-head-main { min-height: 29px; }
.drw-left-head-actions { height: 100%; }

/* Search result actions, replacement preview and the three-dot filter divider. */
.drw-search-filter-toggle-row { display: flex; justify-content: flex-end; height: 13px; padding: 0 8px; margin-top: -3px; }
.drw-search-dots { width: 26px; height: 24px; border: 0; border-radius: 4px; background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 12px; line-height: 9px; cursor: pointer; }
.drw-search-dots:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.drw-search-preview { margin: 4px 7px 2px; padding: 5px 7px; border: 0.5px solid var(--dsw-alias-border-l3); border-radius: 4px; background: var(--dsw-alias-bg-layer-2); font-family: ui-monospace, monospace; font-size: 10px; line-height: 1.55; overflow: hidden; }
.drw-search-preview-line { display: flex; gap: 5px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-secondary); }
.drw-search-preview-line span { flex: none; }
.drw-search-preview-line.is-before { color: var(--dsw-alias-state-error-primary); }
.drw-search-preview-line.is-after { color: var(--dsw-alias-state-success-primary); }
.drw-search-match-row { display: flex; align-items: center; min-width: 0; }
.drw-search-match-row .drw-search-match { flex: 1; min-width: 0; }
.drw-search-dismiss { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; padding: 0; flex: none; margin-right: 4px; border: 0; border-radius: 4px; background: transparent; color: var(--dsw-alias-label-tertiary); font-size: 14px; line-height: 1; cursor: pointer; }
.drw-search-dismiss:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }

/* Source Control rows share the Explorer tree grammar. */
.drw-source-file-row { cursor: pointer; }
.drw-source-file-row:hover { background: var(--dsw-alias-interactive-bg-hover); }
.drw-source-file-row { height: 26px; gap: 4px; border-radius: 4px; font-size: 12px; }
.drw-source-file-row .drw-tree-name { flex: 1; }
.drw-source-marker { display: inline-flex; align-items: center; justify-content: center; min-width: 16px; height: 16px; margin-left: auto; padding: 0 3px; box-sizing: border-box; border-radius: 3px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-tertiary); font-family: ui-monospace, monospace; font-size: 9px; font-weight: 600; }
.drw-source-marker.is-m { color: var(--dsw-alias-state-warn-primary, #b7791f); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #b7791f) 16%, transparent); }
.drw-source-marker.is-a, .drw-source-marker.is-u { color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent); }
.drw-source-marker.is-d { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 14%, transparent); }
.drw-source-marker.is-r, .drw-source-marker.is-c { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent); }
.drw-source-hover-action { display: inline-flex; align-items: center; justify-content: center; width: 20px; height: 20px; flex: none; margin-left: auto; border: 0; border-radius: 4px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 13px; cursor: pointer; }
.drw-source-hover-action:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.drw-source-file-row .drw-source-hover-action + .drw-source-marker { margin-left: 2px; }

/* Source Control: compact commit editor at the top, scrollable change list. */
.drw-source-commit { display: flex; align-items: flex-end; gap: 6px; flex: none; padding: 8px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-1); }
.drw-source-message { flex: 1; min-width: 0; min-height: 30px; max-height: 140px; resize: none; box-sizing: border-box; padding: 6px 8px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; line-height: 1.45; outline: none; }
.drw-source-message:focus { border-color: var(--dsw-alias-brand-primary); }
.drw-source-list { flex: 1; min-height: 0; overflow: auto; padding: 4px 8px 8px 0; scrollbar-gutter: stable; }
.drw-source-control { min-height: 0; }
.drw-source-group { padding: 1px 0; }
.drw-source-group-title { display: flex; align-items: center; gap: 4px; width: 100%; height: 28px; box-sizing: border-box; padding: 0 8px; border: 0; border-radius: 4px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; font-weight: 600; text-align: left; cursor: pointer; }
.drw-source-control .drw-tree-row { box-sizing: border-box; padding-right: 8px; }
.drw-source-group-title:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.drw-source-group-name { min-width: 0; flex: 1; }
.drw-source-group-count { min-width: 18px; padding: 0 5px; box-sizing: border-box; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-tertiary); font-size: 10px; font-weight: 500; line-height: 16px; text-align: center; }

.drw-graph-remotes { flex: none; padding: 6px 8px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); background: var(--dsw-alias-bg-layer-2); max-height: 220px; overflow: auto; }

.drw-graph-remotes .drw-graph-control { width: auto; padding: 0 8px; }

/* SCM header branch control, aligned with the native branch control style. */

.drw-scm-branch { display: inline-flex; align-items: center; gap: 4px; max-width: 180px; height: 24px; padding: 0 6px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 5px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 11px; cursor: pointer; }
.drw-scm-branch:hover { background: var(--dsw-alias-interactive-bg-hover); }
.drw-scm-branch-icon { color: var(--dsw-alias-label-tertiary); }
.drw-scm-branch-count { color: var(--dsw-alias-label-tertiary); font-size: 10px; }

.drw-branch-menu-row { display: flex; align-items: center; min-height: 24px; border-radius: 3px; }
.drw-branch-menu-row:hover { background: var(--dsw-alias-interactive-bg-hover); }
.drw-branch-menu-row.is-current { color: var(--dsw-alias-label-primary); }

/* Native-looking branch control at the composer row; hides the native chip. */
.drw-official-branch-clone { position: relative; display: inline-flex; align-items: center; margin: 0; }
.drw-official-branch-button { display: inline-flex; align-items: center; gap: 4px; height: 24px; padding: 0 4px; border: 0; border-radius: 5px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; cursor: pointer; }
.drw-official-branch-button:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.drw-official-branch-icon { color: var(--dsw-alias-label-tertiary); font-size: 12px; }
.drw-official-branch-name { max-width: 130px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.drw-official-branch-chevron { color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.drw-official-branch-menu { position: absolute; bottom: calc(100% + 6px); left: 0; width: 230px; max-height: 300px; overflow: auto; padding: 4px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 6px; background: var(--dsw-alias-bg-layer-1); box-shadow: var(--dsw-elevation-prominent); }
.drw-branch-menu-action { width: 22px; height: 22px; border: 0; border-radius: 3px; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 13px; cursor: pointer; }
.drw-branch-menu-action:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }
html[data-drw-branch-control="true"] button[aria-label^="Current branch:"] { display: none !important; }
html[data-drw-branch-control="true"][data-drw-worktree="true"] button[aria-label^="Current branch:"] { display: inline-flex !important; }
html[data-drw-branch-control="true"][data-drw-worktree="true"] .drw-official-branch-clone { display: none !important; }

/* Polished native-menu branch list. */
.drw-official-branch-menu { width: 280px; padding: 6px; border-radius: 8px; }

.drw-branch-menu-row { min-height: 32px; padding: 0 5px; gap: 4px; border-radius: 5px; }

.drw-branch-menu-action { width: 24px; height: 24px; opacity: 0; color: var(--dsw-alias-label-tertiary); font-size: 13px; }
.drw-branch-menu-row:hover .drw-branch-menu-action { opacity: 1; }
.drw-branch-menu-action:hover { background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary); }

/* Reference-style branch picker. */
.drw-official-branch-menu { width: 360px; padding: 0; border-radius: 10px; overflow: hidden; }
.drw-branch-search { display: flex; align-items: center; gap: 7px; height: 40px; padding: 0 12px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); color: var(--dsw-alias-label-tertiary); font-size: 16px; }
.drw-branch-search input { flex: 1; min-width: 0; border: 0; outline: none; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; }
.drw-branch-section { padding: 6px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); }
.drw-branch-section-title { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 3px 7px 6px; color: var(--dsw-alias-label-tertiary); font-size: 10px; }
.drw-branch-remote-slug { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-tertiary); font-family: ui-monospace, monospace; }
.drw-branch-row-icon { display: inline-flex; width: 18px; flex: none; color: var(--dsw-alias-label-tertiary); }
.drw-branch-menu-branch { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; border: 0; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 12px; text-align: left; cursor: pointer; padding: 0; }
.drw-branch-current-badge { flex: none; padding: 1px 5px; border-radius: 3px; background: var(--dsw-alias-bg-layer-3); color: var(--dsw-alias-label-tertiary); font-size: 9px; }
.drw-branch-check { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 18px; color: var(--dsw-alias-brand-primary); font-size: 14px; text-align: center; }
.drw-branch-row-actions { display: none; align-items: center; gap: 1px; margin-left: auto; }
.drw-branch-menu-row:hover .drw-branch-row-actions { display: inline-flex; }
.drw-branch-new { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6px; }
.drw-branch-new-main { display: inline-flex; align-items: center; gap: 5px; flex: 1; border: 0; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12px; text-align: left; padding: 6px 7px; border-radius: 5px; cursor: pointer; }
.drw-branch-new-main:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.drw-branch-new-auto { min-height: 24px; border: 0; background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 11px; cursor: pointer; padding: 4px 8px; }
.drw-branch-new-auto:hover { color: var(--dsw-alias-label-primary); }
.drw-branch-menu-branch { flex: 0 1 auto; }
.drw-branch-current-badge { margin-right: auto; }
.drw-branch-fetch { width: 100%; border: 0; border-radius: 5px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 11px; text-align: left; padding: 7px; cursor: pointer; }
.drw-branch-fetch:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }

/* Match the reference picker proportions. */
.drw-official-branch-menu { width: 306px; }
.drw-branch-search { height: 34px; padding: 0 10px; gap: 6px; }
.drw-branch-search input { font-size: 12px; }
.drw-branch-section { padding: 4px 5px; }
.drw-branch-section.is-local { padding-top: 5px; padding-bottom: 7px; }
.drw-branch-section-title { padding: 2px 7px 5px; }
.drw-branch-menu-row { min-height: 30px; padding: 0 6px; }
.drw-branch-menu-branch { font-size: 12px; }
.drw-branch-new { padding: 5px 6px; }
.drw-branch-new-main { padding: 5px 7px; font-size: 11.5px; }
.drw-official-branch-header { margin-right: 2px; }
.drw-branch-check { color: var(--dsw-alias-state-success-primary) !important; }
.drw-official-branch-dock { display: flex; justify-content: flex-start; padding: 2px 6px; }

.drw-graph-remote-globe { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 24px; flex: none; border-radius: 3px; text-decoration: none; font-size: 13px; }
.drw-graph-remote-globe:hover { background: var(--dsw-alias-bg-layer-2); }

/* Inline editable git remotes. */
.drw-remote-table-head, .drw-remote-table-row { display: grid; grid-template-columns: 72px minmax(0, 1fr) 28px; gap: 6px; align-items: center; }
.drw-remote-table-head { padding: 2px 4px 5px; color: var(--dsw-alias-label-tertiary); font-size: 10px; border-bottom: 0.5px solid var(--dsw-alias-border-l3); }
.drw-remote-table-row { min-height: 32px; padding: 2px 4px; border-bottom: 0.5px solid color-mix(in srgb, var(--dsw-alias-border-l3) 60%, transparent); }
.drw-remote-name { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--dsw-alias-label-secondary); font-size: 11px; }
.drw-remote-url { min-width: 0; height: 24px; padding: 0 6px; border: 0.5px solid transparent; border-radius: 4px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 10px; }
.drw-remote-url:hover { background: var(--dsw-alias-bg-layer-2); }
.drw-remote-url:focus { border-color: var(--dsw-alias-brand-primary); background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); outline: none; }
.drw-remote-table-row .drw-edit-error { grid-column: 1 / -1; font-size: 10px; }
.drw-remote-name-input { min-width: 0; height: 24px; padding: 0 6px; border: 0.5px solid var(--dsw-alias-border-l2); border-radius: 4px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 10px; outline: none; }
.drw-remote-name-input:focus, .drw-remote-add-row .drw-remote-url:focus { border-color: var(--dsw-alias-brand-primary); }
.drw-remote-add-confirm { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; padding: 0; border: 0; border-radius: 4px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-brand-primary); font: inherit; font-size: 15px; line-height: 1; cursor: pointer; }
.drw-remote-add-confirm:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover); }
.drw-remote-add-confirm:disabled { opacity: .4; cursor: default; }
.drw-remote-add-entry { display: flex; align-items: center; gap: 5px; width: 100%; margin-top: 4px; padding: 5px 6px; border: 0; border-radius: 6px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 11px; text-align: left; cursor: pointer; }
.drw-remote-add-entry:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
.drw-graph-remotes { max-height: 220px; overflow: auto; }

.drw-session-menu-item {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  min-height: var(--dsh-menu-row-height, 30px);
  padding: 6px 8px;
  border: 0;
  border-radius: var(--dsw-radius-md);
  background: transparent;
  color: var(--dsw-alias-state-error-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  text-align: left;
  cursor: pointer;
}
.drw-session-menu-item > svg { flex: none; width: 14px; height: 14px; color: var(--dsw-alias-state-error-primary); }
.drw-session-menu-item > span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.drw-session-menu-item:hover { background: var(--dsw-alias-interactive-bg-hover-danger); }
.drw-session-menu-item:focus-visible { background: var(--dsw-alias-interactive-bg-hover-danger); outline: none; }

/* Files title toggle: hide the Explorer/Search/SCM column and its resizer. */
.drw-edit-body.is-left-collapsed > .drw-left,
.drw-edit-body.is-left-collapsed > .drw-hresizer { display: none; }

/* Double-clicking the floating Files grip fills the browser page without
   changing the stored floating rectangle. The variables are the dockkit's
   own rest-position inputs; !important beats the inline CSS variables. */
[data-dockkit-float].drw-files-float-fullscreen {
  --dsh-dockkit-float-x: 0px !important;
  --dsh-dockkit-float-y: 0px !important;
  --dsh-dockkit-float-top: 0px !important;
  --dsh-dockkit-float-width: 100vw !important;
  --dsh-dockkit-float-height: 100dvh !important;
  left: 0 !important;
  top: 0 !important;
  width: 100vw !important;
  height: 100dvh !important;
  border-radius: 0 !important;
  box-shadow: none !important;
  z-index: 65 !important;
}
`;

// src/client/styles/08-overrides.css
var overrides_default = '/* Final control sizing and theme refinements; keep this file last. */\n\n/* Unified file-panel control system: one height, one radius, one border. */\n.drw-edit-panel, .drw-official-branch-clone {\n  --drw-space-1: 4px;\n  --drw-space-2: 8px;\n  --drw-space-3: 12px;\n  --drw-space-4: 16px;\n  --drw-space-5: 20px;\n  --drw-space-6: 24px;\n  --drw-radius-sm: 6px;\n  --drw-radius-md: 10px;\n  --drw-radius-lg: 14px;\n  --drw-control-height: 26px;\n  --drw-control-radius: 6px;\n}\n\n.drw-edit-panel .drw-mini-btn,\n.drw-edit-panel .drw-icon-btn,\n.drw-edit-panel .drw-graph-control,\n.drw-edit-panel .drw-graph-select,\n.drw-edit-panel .drw-remote-add-confirm {\n  border-radius: var(--drw-control-radius);\n}\n.drw-edit-panel .drw-mini-btn,\n.drw-edit-panel .drw-graph-control {\n  height: var(--drw-control-height);\n  min-height: var(--drw-control-height);\n}\n.drw-edit-panel .drw-graph-control { width: var(--drw-control-height); }\n.drw-edit-panel .drw-graph-select, .drw-edit-panel .drw-search-input {\n  height: var(--drw-control-height);\n}\n.drw-edit-panel .drw-search-input, .drw-edit-panel .drw-graph-select, .drw-edit-panel .drw-remote-url, .drw-edit-panel .drw-remote-name-input {\n  border-color: var(--dsw-alias-border-l2);\n}\n.drw-edit-panel .drw-remote-url,\n.drw-edit-panel .drw-remote-name-input,\n.drw-edit-panel .drw-remote-add-confirm {\n  height: var(--drw-control-height);\n  border-radius: var(--drw-control-radius);\n}\n.drw-edit-panel .drw-remote-url,\n.drw-edit-panel .drw-remote-name-input { font-size: 11px; }\n.drw-edit-panel .drw-remote-add-confirm { width: var(--drw-control-height); }\n.drw-edit-panel .drw-graph-remote-globe { width: var(--drw-control-height); height: var(--drw-control-height); border-radius: 6px; color: var(--dsw-alias-label-secondary); }\n.drw-edit-panel .drw-graph-remote-globe:hover { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-interactive-bg-hover); }\n.drw-edit-panel .drw-remote-table-head { font-size: 11px; }\n\n/* Controls keep their own box instead of collapsing inside tight toolbars. */\n.drw-btn,\n.drw-mini-btn,\n.drw-graph-control,\n.drw-icon-btn,\n.drw-icon-button,\n.drw-remote-add-confirm,\n.drw-branch-menu-action,\n.drw-search-dots,\n.drw-tab-close,\n.drw-detail-close {\n  box-sizing: border-box;\n  flex: none;\n}\n.drw-mini-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  padding: 0 9px;\n}\n.drw-left-head-actions .drw-mini-btn { padding: 0; }\n.drw-search-dots { display: inline-flex; align-items: center; justify-content: center; }\nbody[data-drw-file-drop="true"] [data-composer-card] { outline: 2px solid var(--dsw-alias-brand-primary, #4f8cff); outline-offset: 2px; }\n.drw-edit-panel .drw-tab-close { width: 24px; height: 24px; }\n.drw-edit-panel .drw-left-head-actions .drw-mini-btn { width: 24px; height: 24px; min-width: 24px; min-height: 24px; border-radius: 5px; }\n.drw-edit-panel .drw-crumb { border-radius: 5px; }\n.drw-edit-panel .drw-remote-table-row { min-height: 34px; }\n.drw-edit-panel .drw-remote-table-head,\n.drw-edit-panel .drw-remote-table-row { grid-template-columns: 78px minmax(0, 1fr) 26px; }\n\n/* Reference badges and detail states stay legible in both themes. */\n.drw-ref-branch {\n  color: var(--dsw-alias-brand-primary);\n  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent);\n  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 35%, transparent);\n}\n.drw-ref-tag {\n  color: var(--dsw-alias-state-warn-primary, #b7791f);\n  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #b7791f) 14%, transparent);\n  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #b7791f) 32%, transparent);\n}\n';

// src/client/styles/badges.css
var badges_default = '.drw-chip {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  max-width: 100%;\n  height: 20px;\n  padding: 0 8px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 999px;\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-secondary);\n  font-size: 11px;\n  line-height: 18px;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.drw-chip strong { color: var(--dsw-alias-label-primary); font-weight: 600; }\n.drw-chip-icon { font-size: 11px; line-height: 1; }\n.drw-row-icon { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; font-size: 11px; line-height: 1; }\n.drw-env-row { display: flex; align-items: flex-start; gap: 8px; padding: 5px 0; color: var(--dsw-alias-label-primary); }\n.drw-env-icon { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; margin-top: 1px; color: var(--dsw-alias-label-secondary); }\n.drw-env-main { display: flex; flex-direction: column; gap: 1px; min-width: 0; }\n.drw-env-title { font-size: 13px; }\n.drw-env-meta { color: var(--dsw-alias-label-tertiary); font-size: 11px; word-break: break-all; }\n\n[class*="hoverContent"][data-drw-hover-label]::before {\n  content: attr(data-drw-hover-label);\n  display: inline-flex;\n  align-items: center;\n  width: max-content;\n  margin-bottom: 7px;\n  padding: 1px 8px;\n  border: 1px solid var(--dsw-alias-border-l2);\n  border-radius: 999px;\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-secondary);\n  font-size: 10px;\n  line-height: 16px;\n  font-weight: 600;\n  letter-spacing: 0.01em;\n}\n[class*="hoverContent"][data-drw-hover="remote"]::before {\n  border-color: #4f8cff55;\n  background: #4f8cff18;\n  color: #4f8cff;\n}\n[class*="hoverContent"][data-drw-hover="local"]::before {\n  border-color: var(--dsw-alias-border-l2);\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-tertiary);\n}\n';

// src/client/styles/index.js
var stylesheet = [foundation_default, editor_default, preview_default, search_default, git_default, tabs_default, workspace_default, overrides_default].join("\n");

// src/client/components/Styles.jsx
function Styles() {
  return h("style", null, stylesheet);
}

// src/client/features/settings/ConnectionForm.jsx
function defaultRootForUser(user) {
  const name = String(user ?? "").trim();
  return name === "" ? "" : `/home/${name}/workspace`;
}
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
        h(Input2, { value: editor.name, placeholder: "my-server", onChange: (event) => setEditor({ ...editor, name: event.target.value }) })
      ),
      h(
        Field,
        { label: t("settings.connections.host") },
        h(Input2, { value: editor.host, placeholder: "server.example.com", onChange: (event) => setEditor({ ...editor, host: event.target.value }) })
      ),
      h(
        Field,
        { label: t("settings.connections.port") },
        h(Input2, { value: editor.port, inputMode: "numeric", onChange: (event) => setEditor({ ...editor, port: event.target.value }) })
      ),
      h(
        Field,
        { label: t("settings.connections.user") },
        h(Input2, {
          value: editor.user,
          onChange: (event) => setEditor({
            ...editor,
            user: event.target.value,
            ...editor.rootTouched ? {} : { rootPath: defaultRootForUser(event.target.value) }
          })
        })
      ),
      h(
        Field,
        { label: t("settings.connections.rootPath"), hint: t("settings.connections.rootPathHint"), className: "drw-span-2" },
        h(Input2, { value: editor.rootPath ?? "", placeholder: "/home/user/workspace", onChange: (event) => setEditor({ ...editor, rootPath: event.target.value, rootTouched: true }) })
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
        h(Input2, { value: editor.keyPath, placeholder: "/home/node/.ssh/id_ed25519", onChange: (event) => setEditor({ ...editor, keyPath: event.target.value }) })
      ) : h("div"),
      h(
        Field,
        { label: t("settings.connections.secret"), hint: t("settings.connections.secretHint") },
        h(Input2, { type: "password", value: editor.secret, placeholder: t("common.optional"), onChange: (event) => setEditor({ ...editor, secret: event.target.value }) })
      )
    ),
    h(
      "div",
      { className: "drw-row", style: { justifyContent: "flex-end" } },
      h(Button2, { variant: "ghost", onClick: onCancel }, t("common.cancel")),
      h(Button2, { variant: "primary", busy, onClick: () => void onSave() }, t("settings.connections.saveTest"))
    )
  );
}

// src/client/features/settings/GitProviderForm.jsx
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
        h(Input2, { value: editor.name, placeholder: t("settings.git.namePlaceholder"), onChange: (event) => setEditor({ ...editor, name: event.target.value }) })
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
        h(Input2, { value: editor.host, placeholder: t("settings.git.hostPlaceholder"), onChange: (event) => setEditor({ ...editor, host: event.target.value }) })
      ),
      h(
        Field,
        { label: t("settings.git.username") },
        h(Input2, { value: editor.username, placeholder: t("settings.git.usernamePlaceholder"), onChange: (event) => setEditor({ ...editor, username: event.target.value }) })
      ),
      h(
        Field,
        {
          label: t("settings.git.token"),
          hint: editor.id && editor.hasToken ? t("settings.git.tokenSavedHint") : t("settings.git.tokenHint")
        },
        h(Input2, {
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
      h(Button2, { variant: "ghost", onClick: onCancel }, t("common.cancel")),
      h(Button2, { variant: "primary", busy, onClick: () => void onSave() }, t("settings.git.save"))
    )
  );
}

// src/client/features/settings/WorkspaceDeleteDialog.jsx
var import_react4 = require("react");
var import_dsh_client_ui_primitives3 = require("@deepseek-ai/dsh-client-ui-primitives");
function WorkspaceDeleteDialog({ open, record, onClose, onDone, t }) {
  const [deleteSessions, setDeleteSessions] = (0, import_react4.useState)(false);
  const [deleteDirectory, setDeleteDirectory] = (0, import_react4.useState)(false);
  const [removeContainer, setRemoveContainer] = (0, import_react4.useState)(false);
  const [busy, setBusy] = (0, import_react4.useState)(false);
  const [error, setError] = (0, import_react4.useState)("");
  (0, import_react4.useEffect)(() => {
    if (!open) return;
    setDeleteSessions(false);
    setDeleteDirectory(false);
    setRemoveContainer(false);
    setBusy(false);
    setError("");
  }, [open, record?.workspaceId]);
  if (!open || record === void 0) return null;
  const sessionCount = record.sessionCount ?? 0;
  const remote = record.remote !== false;
  const submit = async () => {
    setBusy(true);
    setError("");
    try {
      const result = await rpc("workspace.remove", {
        workspaceId: record.workspaceId,
        removeContainer,
        deleteSessions,
        deleteDirectory
      });
      invalidateDescriptors();
      onDone(result, { deleteSessions });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };
  const footer = h(
    Fragment,
    null,
    h(import_dsh_client_ui_primitives3.Button, { variant: "outline", onClick: onClose, disabled: busy }, t("common.cancel")),
    h(import_dsh_client_ui_primitives3.Button, { variant: "primary", onClick: () => void submit(), disabled: busy }, t("common.delete"))
  );
  return h(
    Modal2,
    {
      open,
      width: "sm",
      tone: "warning",
      title: t("settings.delete.title"),
      description: remote ? t("settings.delete.description", { title: record.title }) : t("settings.delete.descriptionLocal", { title: record.title }),
      closeLabel: t("common.close"),
      onClose: busy ? () => {
      } : onClose,
      footer
    },
    h("div", { className: "drw-note drw-mono" }, record.remotePath),
    h(import_dsh_client_ui_primitives3.Checkbox, {
      checked: deleteSessions,
      disabled: busy,
      label: t("settings.delete.sessions", { count: sessionCount }),
      onChange: setDeleteSessions
    }),
    deleteSessions ? h("div", { className: "drw-note" }, t("settings.delete.sessionsWarning")) : null,
    h(import_dsh_client_ui_primitives3.Checkbox, {
      checked: deleteDirectory,
      disabled: busy,
      label: t("settings.delete.files"),
      onChange: setDeleteDirectory
    }),
    remote && record.docker ? h(import_dsh_client_ui_primitives3.Checkbox, {
      checked: removeContainer,
      disabled: busy,
      label: t("settings.delete.container"),
      onChange: setRemoveContainer
    }) : null,
    deleteDirectory ? h(Callout, { tone: "error" }, t("settings.delete.filesWarning")) : null,
    error ? h(Callout, { tone: "error" }, error) : null
  );
}

// src/client/features/settings/SettingsSection.jsx
function SettingsSection({ t }) {
  const descriptors = useDescriptors();
  const connections = descriptors.connections ?? [];
  const workspaces = descriptors.workspaces ?? [];
  const gitProviders = descriptors.gitProviders ?? [];
  const [editor, setEditor] = (0, import_react5.useState)(null);
  const [busy, setBusy] = (0, import_react5.useState)(false);
  const [testingId, setTestingId] = (0, import_react5.useState)("");
  const [feedback, setFeedback] = (0, import_react5.useState)({});
  const [notice, setNotice] = (0, import_react5.useState)(null);
  const [deleteTarget, setDeleteTarget] = (0, import_react5.useState)(null);
  const [providerEditor, setProviderEditor] = (0, import_react5.useState)(null);
  const [error, setError] = (0, import_react5.useState)("");
  const [gitIntercept, setGitIntercept] = (0, import_react5.useState)(false);
  const reload = (0, import_react5.useCallback)(async () => {
    invalidateDescriptors();
  }, []);
  const showError = (0, import_react5.useCallback)((cause) => {
    setError(cause instanceof Error ? cause.message : String(cause));
  }, []);
  (0, import_react5.useEffect)(() => {
    invalidateDescriptors();
  }, []);
  (0, import_react5.useEffect)(() => {
    rpc("git.intercept", {}).then((value) => setGitIntercept(value?.enabled === true)).catch(() => {
    });
  }, []);
  const toggleGitIntercept = (0, import_react5.useCallback)(async (enabled) => {
    setGitIntercept(enabled);
    try {
      const value = await rpc("git.intercept", { enabled });
      setGitIntercept(value?.enabled === true);
    } catch (cause) {
      showError(cause);
    }
  }, [showError]);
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
        rootPath: editor.rootPath,
        rootPathManual: editor.rootTouched === true,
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
  const confirmRemove = (0, import_react5.useCallback)(async ({ title, action, success }) => {
    const confirmed = await confirmDialog({
      title,
      confirmLabel: t("common.delete"),
      cancelLabel: t("common.cancel")
    });
    if (!confirmed) return;
    setBusy(true);
    setError("");
    try {
      await action();
      setNotice({ tone: "success", text: success });
      invalidateDescriptors();
    } catch (cause) {
      showError(cause);
    } finally {
      setBusy(false);
    }
  }, [showError, t]);
  const removeConnection = (0, import_react5.useCallback)((connection) => confirmRemove({
    title: t("settings.connections.deleteConfirm", { name: connection.name }),
    action: () => rpc("connection.remove", { id: connection.id }),
    success: connection.name
  }), [confirmRemove, t]);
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
  const removeProvider = (0, import_react5.useCallback)((provider) => confirmRemove({
    title: t("settings.git.deleteConfirm", { name: provider.name }),
    action: () => rpc("gitProvider.remove", { id: provider.id }),
    success: provider.name
  }), [confirmRemove, t]);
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
        connection.rootPath ? h("div", { className: "drw-connection-meta" }, `Root: ${connection.rootPath}`) : null,
        connection.fingerprint ? h("div", { className: "drw-code" }, connection.fingerprint) : null,
        testingId === connection.id ? h("div", { className: "drw-connection-status" }, h(Spinner, { label: t("settings.connections.testing") })) : state ? h("div", { className: "drw-connection-status", "data-kind": state.kind }, state.text) : null
      ),
      h(
        "div",
        { className: "drw-connection-actions" },
        h(Button2, { size: "sm", disabled: testingId === connection.id, onClick: () => void test(connection) }, t("common.test")),
        h(Button2, {
          size: "sm",
          onClick: () => setEditor({
            id: connection.id,
            name: connection.name,
            host: connection.host,
            port: String(connection.port),
            user: connection.user,
            authType: connection.authType,
            keyPath: connection.keyPath ?? "",
            rootPath: connection.rootPath ?? "",
            rootTouched: connection.rootPathManual === true,
            secret: ""
          })
        }, t("common.edit")),
        h(Button2, { size: "sm", variant: "danger", onClick: () => void removeConnection(connection) }, t("common.delete"))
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
      h(Button2, {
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
      h(Button2, { size: "sm", variant: "danger", disabled: busy, onClick: () => void removeProvider(provider) }, t("common.delete"))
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
      h(Button2, { size: "sm", variant: "danger", disabled: busy, onClick: () => setDeleteTarget(record) }, t("common.delete"))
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
      actions: h(Button2, {
        variant: "primary",
        onClick: () => setEditor({
          id: void 0,
          name: "",
          host: "",
          port: "22",
          user: "",
          authType: "key",
          keyPath: "",
          rootPath: "",
          rootTouched: false,
          secret: ""
        })
      }, h(PlusIcon, { size: 13 }), t("settings.connections.add"))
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
      actions: h(Button2, {
        variant: "primary",
        onClick: () => setProviderEditor({ id: void 0, name: "", kind: "github", host: "github.com", username: "", token: "", hasToken: false })
      }, h(PlusIcon, { size: 13 }), t("settings.git.add"))
    }, providerRows),
    providerEditor ? h(GitProviderForm, {
      editor: providerEditor,
      setEditor: setProviderEditor,
      busy,
      onSave: saveProvider,
      onCancel: () => setProviderEditor(null),
      t
    }) : null,
    h(Section, {
      title: t("settings.gitIntercept.title"),
      description: t("settings.gitIntercept.description")
    }, h(Checkbox, {
      label: t("settings.gitIntercept.enable"),
      hint: t("settings.gitIntercept.hint"),
      checked: gitIntercept,
      onChange: (event) => void toggleGitIntercept(event.target.checked)
    })),
    h(Section, {
      title: t("settings.workspaces.title"),
      description: t("settings.workspaces.description")
    }, workspaceRows),
    h(WorkspaceDeleteDialog, {
      open: deleteTarget !== null,
      record: deleteTarget,
      onClose: () => setDeleteTarget(null),
      onDone: (result) => {
        setDeleteTarget(null);
        const failed = result.errors?.length ?? 0;
        setNotice({
          tone: failed > 0 ? "error" : "success",
          text: t("settings.delete.done", { count: result.sessionsDeleted ?? 0 }) + (failed > 0 ? ` \xB7 ${t("settings.delete.partial", { count: failed })}` : "")
        });
        invalidateDescriptors();
      },
      t
    })
  );
}

// src/client/features/session/SessionBadges.jsx
var import_react6 = require("react");

// ../.build-tools/node_modules/lucide-static/icons/container.svg
var container_default = '<!-- @license lucide-static v1.87.0 - ISC -->\n<svg\n  class="lucide lucide-container"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="M22 7.7c0-.6-.4-1.2-.8-1.5l-6.3-3.9a1.72 1.72 0 0 0-1.7 0l-10.3 6c-.5.2-.9.8-.9 1.4v6.6c0 .5.4 1.2.8 1.5l6.3 3.9a1.72 1.72 0 0 0 1.7 0l10.3-6c.5-.3.9-1 .9-1.5Z" />\n  <path d="M10 21.9V14L2.1 9.1" />\n  <path d="m10 14 11.9-6.9" />\n  <path d="M14 19.8v-8.1" />\n  <path d="M18 17.5V9.4" />\n</svg>\n';

// ../.build-tools/node_modules/lucide-static/icons/square-terminal.svg
var square_terminal_default = '<!-- @license lucide-static v1.87.0 - ISC -->\n<svg\n  class="lucide lucide-square-terminal"\n  xmlns="http://www.w3.org/2000/svg"\n  width="24"\n  height="24"\n  viewBox="0 0 24 24"\n  fill="none"\n  stroke="currentColor"\n  stroke-width="2"\n  stroke-linecap="round"\n  stroke-linejoin="round"\n>\n  <path d="m7 11 2-2-2-2" />\n  <path d="M11 13h4" />\n  <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />\n</svg>\n';

// src/client/features/workspace/workspace-icon.js
function cleanSvg(svg) {
  return svg.replace(/<!--[\s\S]*?-->/gu, "").replace(/\sclass="[^"]*"/u, "").replace(/\s+/gu, " ").trim();
}
function workspaceIconMask(kind = "ssh") {
  const svg = cleanSvg(kind === "docker" ? container_default : square_terminal_default);
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

// src/client/features/session/SessionBadges.jsx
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
  const basename2 = info.remotePath.split("/").filter(Boolean).at(-1) ?? info.remotePath;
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
        "aria-label": `ssh ${info.connection?.name ?? basename2}`
      },
      h("span", { className: "drw-chip-icon", "aria-hidden": "true" }, info.docker ? h(ContainerIcon, { size: 12 }) : h(TerminalIcon, { size: 12 }))
    )
  );
}

// src/client/features/session/SessionDelete.jsx
async function requestDelete(sessionId, title, t, sessions) {
  const confirmed = await confirmDialog({
    title: t("session.deleteTitle"),
    description: t("session.deleteDescription", { title }),
    confirmLabel: t("common.delete"),
    cancelLabel: t("common.cancel")
  });
  if (!confirmed) return false;
  try {
    await rpc("session.delete", { sessionId });
    sessions?.handleSessionRemoved?.(sessionId);
    return true;
  } catch (cause) {
    await alertDialog({
      title: t("session.deleteFailed"),
      description: cause instanceof Error ? cause.message : String(cause),
      closeLabel: t("common.close")
    });
    return false;
  }
}
function SessionDeleteMenuItem({ sessionId, displayTitle, t, useMenuOpenState, sessions }) {
  const [, setMenuOpen] = useMenuOpenState();
  const title = displayTitle || t("session.untitled");
  return h("button", {
    type: "button",
    role: "menuitem",
    className: "drw-session-menu-item",
    onClick: () => {
      setMenuOpen(false);
      void requestDelete(sessionId, title, t, sessions);
    }
  }, h(TrashIcon, { size: 14 }), h("span", null, t("session.delete")));
}

// src/client/features/workspace/WorkspaceDialog.jsx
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
function boundedCrumbs(crumbs, root) {
  if (crumbs.length === 0 || root === void 0 || root === "") return crumbs;
  const normalized = String(root).replace(/\/+$/u, "") || "/";
  const index = crumbs.findIndex((crumb) => String(crumb.path).replace(/\/+$/u, "") === normalized);
  if (index >= 0) return [{ name: normalized, path: normalized }, ...crumbs.slice(index + 1)];
  const fallback = crumbs[1] ?? crumbs[0];
  return fallback === void 0 ? crumbs : [{ name: fallback.path, path: fallback.path }, ...crumbs.slice(2)];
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
  const remoteRootRef = (0, import_react7.useRef)("");
  remoteRootRef.current = remote.listing?.rootPath ?? "";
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
    const root = remoteRootRef.current;
    const next = path?.trim();
    if (next && root && next !== root && !next.startsWith(`${root}/`)) {
      setError(t("error.remotePathOutsideRoot", { root }));
      return;
    }
    setRemote((current) => ({ ...current, loading: true }));
    setError("");
    try {
      const listing = await rpc("browse", { connectionId: id, path: path || void 0 });
      setRemote({ listing, path: listing.path, loading: false });
    } catch (cause) {
      setRemote((current) => ({ ...current, loading: false }));
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }, [t]);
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
  const close3 = (0, import_react7.useCallback)(() => {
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
    const root = remote.listing?.rootPath ?? "";
    if (root !== "" && (target === root || !target.startsWith(`${root}/`))) {
      setError(t("error.remotePathOutsideRoot", { root }));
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
  const localCrumbs = boundedCrumbs(local.listing?.crumbs ?? [], local.listing?.home);
  const folderRow = newFolder.open ? h(
    "div",
    { className: "drw-row" },
    h(Input2, {
      autoFocus: true,
      value: newFolder.name,
      placeholder: t("dialog.folderName"),
      onChange: (event) => setNewFolder({ open: true, name: event.target.value }),
      onKeyDown: (event) => {
        if (event.key === "Enter") void makeFolder();
      }
    }),
    h(Button2, { variant: "primary", size: "sm", onClick: () => void makeFolder() }, t("common.create")),
    h(Button2, { variant: "ghost", size: "sm", onClick: () => setNewFolder({ open: false, name: "" }) }, t("common.cancel"))
  ) : null;
  const footer = h(
    "div",
    { className: "drw-native-dialog-footer" },
    h(
      "div",
      { className: "drw-note" },
      phase.label !== "" ? h(Spinner, { label: `${phase.label} \xB7 ${t("dialog.elapsed", { seconds })}` }) : active.path || ""
    ),
    h(
      "div",
      { className: "drw-row" },
      h(Button2, { variant: "ghost", disabled: locked, onClick: close3 }, t("common.cancel")),
      tab === "local" ? h(Button2, { variant: "primary", disabled: locked || local.loading || local.listing === null, onClick: chooseLocal }, t("dialog.choose")) : h(Button2, {
        variant: "primary",
        busy: locked,
        disabled: locked || remote.loading || connectionId === "" || remote.path.trim() === "" || remote.listing?.rootPath !== void 0 && remote.path.trim().replace(/\/+$/u, "") === remote.listing.rootPath.replace(/\/+$/u, ""),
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
  const remoteCrumbs = remote.listing ? boundedCrumbs(remote.listing.crumbs, remote.listing.rootPath) : [];
  return h(
    Modal2,
    {
      open,
      width: "lg",
      className: "drw-workspace-dialog",
      title: t("dialog.title"),
      description: t("dialog.description"),
      closeLabel: t("common.close"),
      onClose: close3,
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
          h(Input2, {
            value: local.path,
            placeholder: "/workspace",
            onChange: (event) => setLocal((current) => ({ ...current, path: event.target.value })),
            onKeyDown: (event) => {
              if (event.key === "Enter") void loadLocal(local.path);
            }
          }),
          h(Button2, { onClick: () => void loadLocal(local.path) }, t("dialog.go")),
          h(Button2, { onClick: () => setNewFolder({ open: true, name: "" }) }, t("dialog.newFolder"))
        ),
        folderRow,
        local.listing ? h(Crumbs, { crumbs: localCrumbs, onOpen: (path) => void loadLocal(path) }) : null,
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
          h(Input2, {
            value: remote.path,
            placeholder: "/home/user/project",
            onChange: (event) => setRemote((current) => ({ ...current, path: event.target.value })),
            onKeyDown: (event) => {
              if (event.key === "Enter") void loadRemote(connectionId, remote.path);
            }
          }),
          h(Button2, { disabled: !connectionId, onClick: () => void loadRemote(connectionId, remote.path) }, t("dialog.go")),
          h(Button2, { disabled: !connectionId, onClick: () => setNewFolder({ open: true, name: "" }) }, t("dialog.newFolder"))
        ),
        remote.listing?.rootPath ? h("div", { className: "drw-note" }, t("dialog.remote.rootHint", { root: remote.listing.rootPath })) : null,
        folderRow,
        remote.listing ? h(Crumbs, { crumbs: remoteCrumbs ?? [], onOpen: (path) => void loadRemote(connectionId, path) }) : null,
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
                h(Input2, { value: customImage, placeholder: "python:3.14-bookworm", onChange: (event) => setCustomImage(event.target.value) })
              ) : h(
                Field,
                { label: t("dialog.docker.containerName") },
                h(Input2, { value: containerName, placeholder: "dsh-<hash>", onChange: (event) => setContainerName(event.target.value) })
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

// src/client/features/workspace/WorkspaceIconStyle.jsx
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

// src/client/features/workspace/WorkspaceHoverBadge.jsx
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

// src/client/features/files/WorkspaceEditor.jsx
var import_react20 = require("react");

// src/client/features/files/FileTree.jsx
var import_react9 = require("react");

// src/client/core/file-kinds.js
var IMAGE = /* @__PURE__ */ new Set(["png", "jpg", "jpeg", "jfif", "gif", "apng", "webp", "bmp", "ico", "avif", "svg", "tif", "tiff", "heic", "heif"]);
var PDF = /* @__PURE__ */ new Set(["pdf"]);
var VIDEO = /* @__PURE__ */ new Set(["mp4", "webm", "mov", "m4v", "ogv", "avi", "mkv", "ts", "mts", "m2ts", "3gp"]);
var AUDIO = /* @__PURE__ */ new Set(["mp3", "wav", "ogg", "m4a", "flac", "aac", "opus", "oga", "wma", "aiff", "aif"]);
var TEXT = /* @__PURE__ */ new Set([
  "txt",
  "md",
  "markdown",
  "mdx",
  "json",
  "jsonc",
  "json5",
  "yaml",
  "yml",
  "toml",
  "ini",
  "cfg",
  "conf",
  "properties",
  "env",
  "py",
  "pyi",
  "ts",
  "tsx",
  "mts",
  "cts",
  "js",
  "jsx",
  "mjs",
  "cjs",
  "go",
  "rs",
  "java",
  "kt",
  "kts",
  "c",
  "h",
  "cc",
  "cpp",
  "cxx",
  "hpp",
  "cs",
  "php",
  "rb",
  "sh",
  "bash",
  "zsh",
  "fish",
  "ps1",
  "sql",
  "html",
  "htm",
  "css",
  "scss",
  "less",
  "vue",
  "svelte",
  "lua",
  "xml",
  "gradle",
  "gitignore",
  "gitattributes",
  "editorconfig",
  "dockerfile"
]);
function extensionOf(path) {
  const name = String(path ?? "").split("/").at(-1)?.toLowerCase() ?? "";
  if (name === "dockerfile" || name.endsWith(".dockerfile")) return "dockerfile";
  return name.includes(".") ? name.slice(name.lastIndexOf(".") + 1) : "";
}
function fileKind(path) {
  const extension = extensionOf(path);
  if (TEXT.has(extension) || extension === "") return "text";
  if (IMAGE.has(extension)) return "image";
  if (PDF.has(extension)) return "pdf";
  if (VIDEO.has(extension)) return "video";
  if (AUDIO.has(extension)) return "audio";
  return "unknown";
}
function workspaceFileUrl(path) {
  const url = new URL("api/dsh-remote-workspaces/file", document.baseURI);
  url.searchParams.set("path", path);
  return url.href;
}

// src/client/core/context-menu.js
var service;
function installContextMenu(instance) {
  service = instance;
  return () => {
    if (service === instance) service = void 0;
  };
}
function openContextMenu(kind, value, event) {
  if (event !== void 0) {
    event.preventDefault();
    event.stopPropagation();
  }
  service?.open(
    { kind, value },
    event === void 0 ? void 0 : { x: event.clientX, y: event.clientY }
  );
}
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return;
  } catch {
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.append(area);
  area.select();
  try {
    document.execCommand("copy");
  } finally {
    area.remove();
  }
}

// src/client/features/files/FileTree.jsx
function sortEntries(entries) {
  return [...entries].sort((a, b) => a.type === b.type ? a.name.localeCompare(b.name) : a.type === "directory" ? -1 : 1);
}
function treeStateKey(root) {
  return `dsh-remote-workspaces:tree:${encodeURIComponent(String(root ?? ""))}`;
}
function readExpanded(root) {
  try {
    const value = JSON.parse(localStorage.getItem(treeStateKey(root)) ?? "null");
    return Array.isArray(value) ? value.filter((path) => typeof path === "string") : [];
  } catch {
    return [];
  }
}
function FileGlyph({ name, type, expanded }) {
  if (type === "directory") {
    return h(
      "span",
      { className: "drw-tree-icon is-folder", "aria-hidden": "true" },
      h(
        "svg",
        { viewBox: "0 0 16 16", width: 15, height: 15 },
        h("path", { d: expanded ? "M1.7 4.2h5l1.2 1.3h6.4v6.9a1 1 0 0 1-1 1H2.7a1 1 0 0 1-1-1z" : "M1.7 4.2h5l1.2 1.3h6.4v6.9a1 1 0 0 1-1 1H2.7a1 1 0 0 1-1-1z", fill: "currentColor", opacity: 0.92 })
      )
    );
  }
  const ext = name.includes(".") ? name.slice(name.lastIndexOf(".") + 1).toLowerCase() : "";
  const color = /^(ts|tsx)$/u.test(ext) ? "#519aba" : /^(js|jsx|mjs|cjs)$/u.test(ext) ? "#d6bc4a" : /^(py)$/u.test(ext) ? "#519aba" : /^(json)$/u.test(ext) ? "#d6bc4a" : /^(md|markdown)$/u.test(ext) ? "#8a949b" : /^(css|scss|less)$/u.test(ext) ? "#c586c0" : /^(html|htm|vue|svelte)$/u.test(ext) ? "#e44d26" : /^(sh|bash|zsh)$/u.test(ext) ? "#89d185" : "currentColor";
  return h(
    "span",
    { className: "drw-tree-icon is-file", "aria-hidden": "true", style: { color } },
    h(
      "svg",
      { viewBox: "0 0 16 16", width: 14, height: 14 },
      h("path", { d: "M4 1.8h5.1L12.2 5v9.2H4z", fill: "none", stroke: "currentColor", strokeWidth: 1.1 }),
      h("path", { d: "M9 1.9V5h3.1", fill: "none", stroke: "currentColor", strokeWidth: 1.1 })
    )
  );
}
function FileTree({ root, activePath, onOpen, onChanged, refreshKey, t }) {
  const [children, setChildren] = (0, import_react9.useState)({});
  const [expanded, setExpanded] = (0, import_react9.useState)(() => new Set(readExpanded(root)));
  const [loading, setLoading] = (0, import_react9.useState)(() => /* @__PURE__ */ new Set());
  const [error, setError] = (0, import_react9.useState)("");
  const [dropTarget, setDropTarget] = (0, import_react9.useState)(null);
  const dragSource = (0, import_react9.useRef)(null);
  const fileCache = (0, import_react9.useRef)(/* @__PURE__ */ new Map());
  const load = (0, import_react9.useCallback)(async (path) => {
    setLoading((current) => new Set(current).add(path));
    try {
      const entries = await rpc("workspace.listDir", { path });
      setChildren((current) => ({ ...current, [path]: sortEntries(entries) }));
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setLoading((current) => {
        const next = new Set(current);
        next.delete(path);
        return next;
      });
    }
  }, []);
  (0, import_react9.useEffect)(() => {
    if (typeof root === "string" && root.length > 0) {
      setChildren({});
      const saved = readExpanded(root);
      const next = [.../* @__PURE__ */ new Set([root, ...saved])];
      setExpanded(new Set(next));
      setError("");
      void Promise.all(next.map((path) => load(path)));
    }
  }, [root, refreshKey, load]);
  (0, import_react9.useEffect)(() => {
    if (typeof root !== "string" || root.length === 0) return;
    try {
      localStorage.setItem(treeStateKey(root), JSON.stringify([...expanded]));
    } catch {
    }
  }, [expanded, root]);
  const toggle = async (path) => {
    if (expanded.has(path)) {
      setExpanded((current) => {
        const next = new Set(current);
        next.delete(path);
        return next;
      });
      return;
    }
    setExpanded((current) => new Set(current).add(path));
    if (children[path] === void 0 && !loading.has(path)) await load(path);
  };
  const primeDragFile = async (node) => {
    if (node.type !== "file" || fileCache.current.has(node.path)) return;
    try {
      const response = await fetch(workspaceFileUrl(node.path), { credentials: "same-origin" });
      if (!response.ok) return;
      const blob = await response.blob();
      fileCache.current.set(node.path, new File([blob], node.name, { type: blob.type }));
    } catch {
    }
  };
  const onDragStart = (event, node) => {
    if (node.type !== "file") {
      event.preventDefault();
      return;
    }
    if (!fileCache.current.has(node.path)) void primeDragFile(node);
    dragSource.current = node.path;
    event.dataTransfer.effectAllowed = "copyMove";
    event.dataTransfer.setData("application/x-dsh-remote-path", node.path);
    event.dataTransfer.setData("text/plain", node.path);
    const cached = fileCache.current.get(node.path);
    if (cached !== void 0) {
      try {
        event.dataTransfer.items.add(cached);
      } catch {
      }
    }
  };
  const moveTo = async (target, source = dragSource.current) => {
    if (typeof source !== "string" || source === "") return;
    const parent = source.slice(0, Math.max(0, source.lastIndexOf("/"))) || "/";
    if (target === parent) return;
    setError("");
    try {
      await rpc("workspace.move", { path: source, directory: target });
      await load(target);
      onChanged?.();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      dragSource.current = null;
      setDropTarget(null);
    }
  };
  const uploadTo = async (target, files) => {
    if (files.length === 0) return;
    setError("");
    try {
      for (const file of files) {
        const buffer = new Uint8Array(await file.arrayBuffer());
        let binary = "";
        for (let index = 0; index < buffer.length; index += 32768) binary += String.fromCharCode(...buffer.subarray(index, index + 32768));
        await rpc("workspace.upload", { directory: target, name: file.name, data: btoa(binary) });
      }
      await load(target);
      onChanged?.();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setDropTarget(null);
    }
  };
  (0, import_react9.useEffect)(() => {
    const clearDragState = () => {
      delete document.body.dataset.drwFileDrop;
    };
    const attachToComposer = async (path, target, event) => {
      try {
        const response = await fetch(workspaceFileUrl(path), { credentials: "same-origin" });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const blob = await response.blob();
        const name = path.split("/").at(-1) || "file";
        const file = new File([blob], name, { type: blob.type || "application/octet-stream" });
        const transfer = new DataTransfer();
        transfer.items.add(file);
        target.dispatchEvent(new DragEvent("drop", {
          bubbles: true,
          cancelable: true,
          clientX: event.clientX,
          clientY: event.clientY,
          dataTransfer: transfer
        }));
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : String(cause));
      }
    };
    const onDrop = (event) => {
      clearDragState();
      const transfer = event.dataTransfer;
      if (transfer === null || transfer === void 0) return;
      if (transfer.files.length > 0) return;
      const path = transfer.getData("application/x-dsh-remote-path");
      if (path === "" || !(event.target instanceof Element)) return;
      const composer = event.target.closest("[data-composer-card]");
      if (composer === null) return;
      event.preventDefault();
      event.stopPropagation();
      void attachToComposer(path, composer, event);
    };
    const onDragOver = (event) => {
      const transfer = event.dataTransfer;
      if (transfer === null || transfer === void 0) return clearDragState();
      if (!transfer.types.includes("application/x-dsh-remote-path")) return clearDragState();
      if (event.target instanceof Element && event.target.closest("[data-composer-card]") !== null) {
        document.body.dataset.drwFileDrop = "true";
      } else clearDragState();
    };
    document.addEventListener("drop", onDrop, true);
    document.addEventListener("dragover", onDragOver, true);
    document.addEventListener("dragleave", clearDragState, true);
    document.addEventListener("dragend", clearDragState, true);
    return () => {
      clearDragState();
      document.removeEventListener("drop", onDrop, true);
      document.removeEventListener("dragover", onDragOver, true);
      document.removeEventListener("dragleave", clearDragState, true);
      document.removeEventListener("dragend", clearDragState, true);
    };
  }, []);
  const acceptDrop = (event, target) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer.types.includes("application/x-dsh-remote-path")) void moveTo(target);
    else if (event.dataTransfer.files.length > 0) void uploadTo(target, [...event.dataTransfer.files]);
  };
  const dropOver = (event, target) => {
    const types = event.dataTransfer.types;
    if (types.includes("application/x-dsh-remote-path") || types.includes("Files")) {
      event.preventDefault();
      event.stopPropagation();
      event.dataTransfer.dropEffect = types.includes("application/x-dsh-remote-path") ? "move" : "copy";
      setDropTarget(target);
    }
  };
  (0, import_react9.useEffect)(() => {
    const listener2 = async (event) => {
      const action = event.detail?.action;
      if (action === "collapse") {
        setExpanded(/* @__PURE__ */ new Set([root]));
        return;
      }
      if (action === "refresh") {
        const directory2 = typeof event.detail?.directory === "string" ? event.detail.directory : root;
        await load(directory2);
        setExpanded((current) => {
          const next = new Set(current);
          next.add(root);
          let cursor = directory2;
          while (cursor !== root && cursor.startsWith(`${root}/`)) {
            next.add(cursor);
            cursor = cursor.slice(0, Math.max(1, cursor.lastIndexOf("/")));
          }
          return next;
        });
        onChanged?.();
        return;
      }
      if (action !== "newFile" && action !== "newFolder") return;
      const directory = typeof event.detail?.directory === "string" ? event.detail.directory : root;
      const name = await promptDialog({
        title: action === "newFile" ? t("explorer.newFile") : t("explorer.newFolder"),
        label: action === "newFile" ? t("explorer.newFilePrompt") : t("explorer.newFolderPrompt"),
        confirmLabel: t("common.create"),
        cancelLabel: t("common.cancel")
      });
      if (name === null || name === "" || name.includes("/")) return;
      try {
        await rpc("workspace.entry.create", { path: `${directory.replace(/\/+$/u, "")}/${name}`, type: action === "newFile" ? "file" : "directory" });
        await load(directory);
        onChanged?.();
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : String(cause));
      }
    };
    window.addEventListener("dsh-remote-explorer-action", listener2);
    return () => window.removeEventListener("dsh-remote-explorer-action", listener2);
  }, [root, load, onChanged, t]);
  const row = (node, depth) => {
    const isDir = node.type === "directory";
    const open = isDir && expanded.has(node.path);
    const active = node.path === activePath;
    return h(
      "div",
      { key: node.path, className: "drw-tree-node" },
      h(
        "button",
        {
          type: "button",
          className: `drw-tree-row${active ? " is-active" : ""}${dropTarget === node.path ? " is-drop-target" : ""}`,
          style: { paddingLeft: `${8 + depth * 14}px` },
          title: node.path,
          draggable: node.type === "file",
          onPointerDown: () => {
            if (node.type === "file") void primeDragFile(node);
          },
          onDragStart: (event) => onDragStart(event, node),
          onDragEnd: () => {
            dragSource.current = null;
            setDropTarget(null);
          },
          onDragOver: isDir ? (event) => dropOver(event, node.path) : void 0,
          onDrop: isDir ? (event) => acceptDrop(event, node.path) : void 0,
          onClick: () => isDir ? void toggle(node.path) : onOpen(node.path),
          onContextMenu: (event) => openContextMenu("remote-files.tree", { root, path: node.path, type: node.type }, event)
        },
        h("span", { className: `drw-tree-chevron${isDir ? "" : " is-empty"}${open ? " is-open" : ""}`, "aria-hidden": "true" }, isDir ? "\u203A" : ""),
        h(FileGlyph, { name: node.name, type: node.type, expanded: open }),
        h("span", { className: "drw-tree-name" }, node.name),
        loading.has(node.path) ? h("span", { className: "drw-tree-loading" }, "\u2026") : null
      ),
      open ? (children[node.path] ?? []).map((child) => row(child, depth + 1)) : null
    );
  };
  if (typeof root !== "string" || root.length === 0) {
    return h("div", { className: "drw-tree drw-tree-empty" }, t("edit.noWorkspace"));
  }
  return h(
    "div",
    {
      className: `drw-tree${dropTarget === root ? " is-drop-target" : ""}`,
      onDragOver: (event) => dropOver(event, root),
      onDrop: (event) => acceptDrop(event, root)
    },
    h(
      "div",
      { className: "drw-tree-root", title: root },
      h("span", { className: "drw-tree-root-icon", "aria-hidden": "true" }, h(FolderIcon, { size: 14 })),
      h("span", { className: "drw-tree-root-name" }, root)
    ),
    error ? h("div", { className: "drw-tree-error" }, error) : null,
    (children[root] ?? []).map((node) => row(node, 0)),
    children[root] === void 0 && !loading.has(root) ? h("div", { className: "drw-tree-empty" }, t("edit.loadingFiles")) : null
  );
}

// src/client/features/files/MonacoEditor.jsx
var import_react11 = require("react");

// src/client/core/editor-settings.js
var import_react10 = require("react");
var KEY = "dsh-remote-workspaces:minimap";
var EVENT = "dsh-remote-minimap-changed";
function minimapEnabled() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}
function setMinimap(enabled) {
  try {
    localStorage.setItem(KEY, enabled ? "1" : "0");
  } catch {
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: enabled }));
}
function useMinimap() {
  const [enabled, setEnabled] = (0, import_react10.useState)(minimapEnabled);
  (0, import_react10.useEffect)(() => {
    const listener2 = () => setEnabled(minimapEnabled());
    window.addEventListener(EVENT, listener2);
    window.addEventListener("storage", listener2);
    return () => {
      window.removeEventListener(EVENT, listener2);
      window.removeEventListener("storage", listener2);
    };
  }, []);
  return [enabled, setMinimap];
}

// src/client/features/files/MonacoEditor.jsx
var monacoPromise;
var loadingScript;
function script(src) {
  if (loadingScript !== void 0) return loadingScript;
  loadingScript = new Promise((resolve, reject) => {
    const element = document.createElement("script");
    element.src = src;
    element.async = true;
    element.onload = () => resolve();
    element.onerror = () => reject(new Error(`cannot load Monaco loader from ${src}`));
    document.head.appendChild(element);
  });
  return loadingScript;
}
function languageOf(path) {
  const name = String(path ?? "").split("/").at(-1)?.toLowerCase() ?? "";
  if (name === "dockerfile" || name.endsWith(".dockerfile")) return "dockerfile";
  const extension = name.includes(".") ? name.slice(name.lastIndexOf(".") + 1) : "";
  return {
    js: "javascript",
    jsx: "javascript",
    mjs: "javascript",
    cjs: "javascript",
    ts: "typescript",
    tsx: "typescript",
    mts: "typescript",
    cts: "typescript",
    json: "json",
    jsonc: "json",
    json5: "json",
    md: "markdown",
    markdown: "markdown",
    mdx: "mdx",
    css: "css",
    scss: "scss",
    less: "less",
    html: "html",
    htm: "html",
    vue: "html",
    svelte: "html",
    xml: "xml",
    yaml: "yaml",
    yml: "yaml",
    toml: "ini",
    ini: "ini",
    cfg: "ini",
    conf: "ini",
    py: "python",
    pyi: "python",
    sh: "shell",
    bash: "shell",
    zsh: "shell",
    fish: "shell",
    ps1: "powershell",
    lua: "lua",
    java: "java",
    c: "c",
    h: "c",
    cc: "cpp",
    cpp: "cpp",
    hpp: "cpp",
    cs: "csharp",
    go: "go",
    rs: "rust",
    rb: "ruby",
    php: "php",
    sql: "sql",
    kt: "kotlin",
    kts: "kotlin",
    swift: "swift",
    dart: "dart",
    v: "verilog",
    sv: "systemverilog",
    tcl: "tcl",
    txt: "plaintext",
    log: "plaintext",
    env: "ini",
    properties: "ini",
    gitignore: "plaintext",
    gitattributes: "ini",
    editorconfig: "ini"
  }[extension] ?? "plaintext";
}
function themeName() {
  const root = document.documentElement;
  const declared = root.dataset.theme ?? root.getAttribute("data-color-scheme") ?? "";
  if (/dark/i.test(declared)) return "vs-dark";
  if (/light/i.test(declared)) return "vs";
  try {
    const bg = getComputedStyle(document.body).backgroundColor.match(/\d+/gu)?.map(Number);
    if (bg !== void 0 && bg.length >= 3) {
      const luminance = (0.2126 * bg[0] + 0.7152 * bg[1] + 0.0722 * bg[2]) / 255;
      return luminance < 0.45 ? "vs-dark" : "vs";
    }
  } catch {
  }
  return "vs-dark";
}
function ensureRemoteTheme(monaco) {
  const dark = themeName().includes("dark");
  const id = "dsh-remote-editor";
  monaco.editor.defineTheme(id, {
    base: dark ? "vs-dark" : "vs",
    inherit: true,
    rules: [],
    colors: {
      "diffEditor.insertedTextBackground": dark ? "#2ea04366" : "#2ea04340",
      "diffEditor.removedTextBackground": dark ? "#f8514966" : "#f8514940",
      "diffEditor.insertedLineBackground": dark ? "#1b4721" : "#d7f5dd",
      "diffEditor.removedLineBackground": dark ? "#4b1f1f" : "#ffd7d5",
      "diffEditorGutter.insertedLineBackground": dark ? "#2ea04355" : "#b7e6c1",
      "diffEditorGutter.removedLineBackground": dark ? "#f8514955" : "#ffc9c6",
      "diffEditorOverview.insertedForeground": "#2ea04380",
      "diffEditorOverview.removedForeground": "#f8514980"
    }
  });
  return id;
}
function loadMonaco() {
  if (globalThis.monaco?.editor !== void 0) return Promise.resolve(globalThis.monaco);
  if (monacoPromise !== void 0) return monacoPromise;
  monacoPromise = (async () => {
    const base = new URL("dsh-remote-workspaces/monaco/vs", document.baseURI).href.replace(/\/+$/u, "");
    if (typeof globalThis.require !== "function") await script(`${base}/loader.js`);
    globalThis.require.config({ paths: { vs: base }, "vs/nls": { availableLanguages: {} } });
    globalThis.MonacoEnvironment = {
      getWorkerUrl: () => `${base}/base/worker/workerMain.js`
    };
    await new Promise((resolve, reject) => {
      globalThis.require(["vs/editor/editor.main"], resolve, reject);
    });
    if (globalThis.monaco?.editor === void 0) throw new Error("Monaco editor did not initialize");
    return globalThis.monaco;
  })().catch((error) => {
    monacoPromise = void 0;
    throw error;
  });
  return monacoPromise;
}
function MonacoEditor({ path, value, readOnly = false, onChange, onSave, revealLine, revealColumn, revealNonce, initialScrollTop, initialScrollLeft, onScroll }) {
  const host = (0, import_react11.useRef)(null);
  const editor = (0, import_react11.useRef)(null);
  const applying = (0, import_react11.useRef)(false);
  const callbacks = (0, import_react11.useRef)({ onChange, onSave, onScroll });
  const [state, setState] = (0, import_react11.useState)({ ready: false, error: "" });
  const [minimap] = useMinimap();
  callbacks.current = { onChange, onSave, onScroll };
  (0, import_react11.useEffect)(() => {
    let disposed = false;
    let subscription;
    loadMonaco().then((monaco) => {
      if (disposed || host.current === null) return;
      const instance = monaco.editor.create(host.current, {
        value,
        language: languageOf(path),
        theme: ensureRemoteTheme(monaco),
        automaticLayout: true,
        readOnly,
        minimap: { enabled: minimap, showSlider: "always", renderCharacters: false, maxColumn: 120 },
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace",
        fontSize: 13,
        lineHeight: 20,
        scrollBeyondLastLine: false,
        smoothScrolling: true,
        renderWhitespace: "selection",
        padding: { top: 8, bottom: 8 },
        tabSize: 2,
        wordWrap: "off",
        fixedOverflowWidgets: true
      });
      editor.current = instance;
      const contentSubscription = instance.onDidChangeModelContent(() => {
        if (!applying.current) callbacks.current.onChange?.(instance.getValue());
      });
      const scrollSubscription = instance.onDidScrollChange(() => {
        callbacks.current.onScroll?.(instance.getScrollTop(), instance.getScrollLeft());
      });
      subscription = { dispose: () => {
        scrollSubscription?.dispose?.();
        contentSubscription?.dispose?.();
      } };
      if (Number.isFinite(initialScrollTop) && initialScrollTop > 0) instance.setScrollTop(initialScrollTop);
      if (Number.isFinite(initialScrollLeft) && initialScrollLeft > 0) instance.setScrollLeft(initialScrollLeft);
      const wheel = (event) => {
        if (!(event.target instanceof Element) || event.target.closest(".minimap") === null) return;
        event.preventDefault();
        instance.setScrollTop(instance.getScrollTop() + event.deltaY);
      };
      host.current?.addEventListener("wheel", wheel, { passive: false });
      instance.onDidDispose?.(() => host.current?.removeEventListener("wheel", wheel));
      instance.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => callbacks.current.onSave?.());
      setState({ ready: true, error: "" });
    }).catch((error) => {
      if (!disposed) setState({ ready: false, error: error instanceof Error ? error.message : String(error) });
    });
    return () => {
      disposed = true;
      subscription?.dispose();
      editor.current?.dispose();
      editor.current = null;
    };
  }, []);
  (0, import_react11.useEffect)(() => {
    const instance = editor.current;
    if (instance === null || applying.current) return;
    if (instance.getValue() === value) return;
    applying.current = true;
    try {
      instance.setValue(value);
      const monaco = globalThis.monaco;
      if (monaco !== void 0) monaco.editor.setModelLanguage(instance.getModel(), languageOf(path));
    } finally {
      applying.current = false;
    }
  }, [value]);
  (0, import_react11.useEffect)(() => {
    const instance = editor.current;
    if (instance === null) return;
    instance.updateOptions({ readOnly });
  }, [readOnly]);
  (0, import_react11.useEffect)(() => {
    editor.current?.updateOptions({ minimap: { enabled: minimap } });
  }, [minimap]);
  (0, import_react11.useEffect)(() => {
    const instance = editor.current;
    const monaco = globalThis.monaco;
    if (instance === null || monaco === void 0 || !Number.isSafeInteger(revealLine) || revealLine < 1) return;
    const apply = () => {
      if (editor.current !== instance) return;
      try {
        const model = instance.getModel();
        const line = Math.min(revealLine, Math.max(1, model?.getLineCount() ?? revealLine));
        instance.revealLineInCenter(line);
        instance.setPosition({ lineNumber: line, column: Math.max(1, revealColumn ?? 1) });
        instance.focus();
      } catch {
      }
    };
    apply();
    const frame = requestAnimationFrame(apply);
    return () => cancelAnimationFrame(frame);
  }, [revealLine, revealColumn, revealNonce, state.ready]);
  return h(
    "div",
    { className: "drw-monaco-wrap" },
    state.error !== "" ? h("div", { className: "drw-edit-error" }, state.error) : null,
    h("div", { ref: host, className: "drw-monaco-host", "data-monaco-ready": state.ready ? "true" : "false" }),
    state.ready ? null : h("div", { className: "drw-monaco-loading" }, "Loading Monaco\u2026")
  );
}

// src/client/features/files/FilePreview.jsx
var import_react12 = require("react");

// src/client/core/path.js
function basename(path) {
  return String(path).split("/").at(-1) ?? String(path);
}
function dirname(path) {
  const at = String(path).lastIndexOf("/");
  return at > 0 ? String(path).slice(0, at) : "/";
}

// src/client/features/files/FilePreview.jsx
function formatBytes(value) {
  const bytes = Number(value);
  if (!Number.isFinite(bytes) || bytes < 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
function hexDump(bytes) {
  const lines = [];
  const limit = Math.min(bytes.length, 32 * 1024);
  for (let offset = 0; offset < limit; offset += 16) {
    const chunk = [...bytes.slice(offset, offset + 16)];
    const hex = chunk.map((value) => value.toString(16).padStart(2, "0")).join(" ");
    const ascii = chunk.map((value) => value >= 32 && value < 127 ? String.fromCharCode(value) : ".").join("");
    lines.push(`${offset.toString(16).padStart(8, "0")}  ${hex.padEnd(47, " ")}  ${ascii}`);
  }
  return `${lines.join("\n")}${bytes.length > limit ? `

\u2026 ${formatBytes(bytes.length - limit)} not shown` : ""}`;
}
function HexPreview({ path, name, onBack, t }) {
  const [text, setText] = (0, import_react12.useState)("");
  const [error, setError] = (0, import_react12.useState)("");
  (0, import_react12.useEffect)(() => {
    let active = true;
    fetch(workspaceFileUrl(path), { credentials: "same-origin" }).then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.arrayBuffer();
    }).then((buffer) => {
      if (active) setText(hexDump(new Uint8Array(buffer)));
    }).catch((cause) => {
      if (active) setError(cause instanceof Error ? cause.message : String(cause));
    });
    return () => {
      active = false;
    };
  }, [path]);
  return h(
    "div",
    { className: "drw-hex-panel" },
    h(
      "div",
      { className: "drw-hex-head" },
      h("span", null, `${name} \xB7 ${t("edit.hexTitle")}`),
      h("button", { type: "button", className: "drw-mini-btn", onClick: onBack }, t("edit.preview"))
    ),
    error ? h("div", { className: "drw-edit-error" }, error) : null,
    text === "" ? h("div", { className: "drw-search-empty" }, t("edit.loadingFiles")) : h("pre", { className: "drw-hex-code" }, text)
  );
}
function BinaryPrompt({ path, name, size, t }) {
  const [hex, setHex] = (0, import_react12.useState)(false);
  if (hex) return h(HexPreview, { path, name, onBack: () => setHex(false), t });
  const url = workspaceFileUrl(path);
  return h(
    "div",
    { className: "drw-preview-binary" },
    h("div", { className: "drw-preview-icon" }, "\u25A6"),
    h("div", { className: "drw-preview-title" }, name),
    h("div", { className: "drw-preview-caption" }, `${t("edit.binaryFile")}${size === void 0 ? "" : ` \xB7 ${formatBytes(size)}`}`),
    h("div", { className: "drw-preview-caption" }, t("edit.binaryHint")),
    h(
      "div",
      { className: "drw-preview-actions" },
      h("button", { type: "button", className: "drw-mini-btn", onClick: () => setHex(true) }, t("edit.hexPreview")),
      h("a", { className: "drw-preview-download", href: url, download: name }, t("edit.download"))
    )
  );
}
function ImagePreview({ path, name, size, onFail, t }) {
  const [zoom, setZoom] = (0, import_react12.useState)(1);
  const [fit, setFit] = (0, import_react12.useState)(true);
  const [natural, setNatural] = (0, import_react12.useState)(null);
  const stage = (0, import_react12.useRef)(null);
  const zoomRef = (0, import_react12.useRef)(zoom);
  const fitRef = (0, import_react12.useRef)(fit);
  const drag = (0, import_react12.useRef)(null);
  const anchor = (0, import_react12.useRef)(null);
  const url = workspaceFileUrl(path);
  (0, import_react12.useEffect)(() => {
    zoomRef.current = zoom;
  }, [zoom]);
  (0, import_react12.useEffect)(() => {
    fitRef.current = fit;
  }, [fit]);
  const clampZoom = (value) => Math.min(8, Math.max(0.1, value));
  const image = () => stage.current?.querySelector("img");
  const fittedScale = () => {
    const img = image();
    if (fitRef.current && img?.naturalWidth > 0) return img.getBoundingClientRect().width / img.naturalWidth;
    return zoomRef.current;
  };
  const centerAnchor = () => {
    if (stage.current === null) return void 0;
    const rect = stage.current.getBoundingClientRect();
    return { fx: 0.5, fy: 0.5, clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 };
  };
  const zoomTo = (value, target = centerAnchor()) => {
    anchor.current = target;
    setFit(false);
    setZoom(clampZoom(value));
  };
  const resetFit = () => {
    anchor.current = null;
    setFit(true);
    if (stage.current !== null) {
      stage.current.scrollLeft = 0;
      stage.current.scrollTop = 0;
    }
  };
  (0, import_react12.useEffect)(() => {
    const el = stage.current;
    if (el === null) return void 0;
    const onWheel = (event) => {
      event.preventDefault();
      event.stopPropagation();
      const img = image();
      const imageRect = img?.getBoundingClientRect();
      const fx = imageRect !== void 0 && imageRect.width > 0 ? (event.clientX - imageRect.left) / imageRect.width : 0.5;
      const fy = imageRect !== void 0 && imageRect.height > 0 ? (event.clientY - imageRect.top) / imageRect.height : 0.5;
      const base = fittedScale();
      const next = clampZoom(base * (event.deltaY < 0 ? 1.12 : 1 / 1.12));
      if (Math.abs(next - base) < 1e-4) return;
      anchor.current = { fx, fy, clientX: event.clientX, clientY: event.clientY };
      setFit(false);
      setZoom(next);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);
  (0, import_react12.useLayoutEffect)(() => {
    const pending4 = anchor.current;
    const el = stage.current;
    const img = image();
    if (pending4 === void 0 || pending4 === null || el === null || img === null) return;
    anchor.current = null;
    const rect = img.getBoundingClientRect();
    const targetX = rect.left + pending4.fx * rect.width;
    const targetY = rect.top + pending4.fy * rect.height;
    el.scrollLeft += targetX - pending4.clientX;
    el.scrollTop += targetY - pending4.clientY;
  }, [zoom, fit, natural]);
  const startDrag = (event) => {
    if (event.button !== 0 || stage.current === null) return;
    event.preventDefault();
    event.stopPropagation();
    drag.current = { x: event.clientX, y: event.clientY, left: stage.current.scrollLeft, top: stage.current.scrollTop };
    stage.current.setPointerCapture(event.pointerId);
    stage.current.classList.add("is-dragging");
  };
  const moveDrag = (event) => {
    if (drag.current === null || stage.current === null) return;
    event.preventDefault();
    event.stopPropagation();
    stage.current.scrollLeft = drag.current.left - (event.clientX - drag.current.x);
    stage.current.scrollTop = drag.current.top - (event.clientY - drag.current.y);
  };
  const endDrag = (event) => {
    if (drag.current === null || stage.current === null) return;
    event.stopPropagation();
    drag.current = null;
    stage.current.classList.remove("is-dragging");
    if (stage.current.hasPointerCapture(event.pointerId)) stage.current.releasePointerCapture(event.pointerId);
  };
  return h(
    "div",
    { className: "drw-preview-image" },
    h(
      "div",
      { className: "drw-image-tools" },
      h("button", { type: "button", className: "drw-mini-btn", title: t("edit.zoomOut"), onClick: () => zoomTo(fittedScale() / 1.25) }, h(MinusIcon, { size: 14 })),
      h("span", { className: "drw-image-zoom" }, fit ? "Fit" : `${Math.round(zoom * 100)}%`),
      h("button", { type: "button", className: "drw-mini-btn", title: t("edit.zoomIn"), onClick: () => zoomTo(fittedScale() * 1.25) }, h(PlusIcon, { size: 14 })),
      h("button", { type: "button", className: `drw-mini-btn${fit ? " is-on" : ""}`, onClick: resetFit }, t("edit.fitImage")),
      h("button", { type: "button", className: `drw-mini-btn${!fit && zoom === 1 ? " is-on" : ""}`, onClick: () => zoomTo(1) }, "1:1")
    ),
    h(
      "div",
      {
        ref: stage,
        className: "drw-image-stage",
        onPointerDown: startDrag,
        onPointerMove: moveDrag,
        onPointerUp: endDrag,
        onPointerCancel: endDrag
      },
      h(
        "div",
        { className: `drw-image-canvas${fit ? " is-fit" : " is-zoom"}` },
        h("img", {
          src: url,
          alt: name,
          onError: onFail,
          draggable: false,
          onLoad: (event) => setNatural({ width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight }),
          onDragStart: (event) => {
            event.preventDefault();
            event.stopPropagation();
          },
          style: fit ? { maxWidth: "100%", maxHeight: "100%" } : { width: natural === null ? void 0 : `${natural.width * zoom}px`, height: natural === null ? void 0 : `${natural.height * zoom}px`, maxWidth: "none", maxHeight: "none" }
        })
      )
    ),
    h("div", { className: "drw-preview-caption" }, `${name}${size === void 0 ? "" : ` \xB7 ${formatBytes(size)}`}`)
  );
}
function FilePreview({ path, kind, size, t }) {
  const [failed, setFailed] = (0, import_react12.useState)(false);
  const name = basename(path);
  if (failed) return h(BinaryPrompt, { path, name, size, t });
  if (kind === "image") return h(ImagePreview, { path, name, size, onFail: () => setFailed(true), t });
  if (kind === "pdf") {
    const url = workspaceFileUrl(path);
    return h(
      "div",
      { className: "drw-preview-pdf" },
      h("iframe", { src: url, title: name }),
      h("a", { className: "drw-preview-download", href: url, download: name }, t("edit.download"))
    );
  }
  if (kind === "video") {
    return h(
      "div",
      { className: "drw-preview-media" },
      h("video", { src: workspaceFileUrl(path), controls: true, preload: "metadata", onError: () => setFailed(true) }),
      h("div", { className: "drw-preview-caption" }, `${name}${size === void 0 ? "" : ` \xB7 ${formatBytes(size)}`}`)
    );
  }
  if (kind === "audio") {
    return h(
      "div",
      { className: "drw-preview-media is-audio" },
      h("div", { className: "drw-preview-icon" }, "\u266B"),
      h("div", { className: "drw-preview-title" }, name),
      h("audio", { src: workspaceFileUrl(path), controls: true, onError: () => setFailed(true) }),
      h("div", { className: "drw-preview-caption" }, size === void 0 ? "" : formatBytes(size))
    );
  }
  return h(BinaryPrompt, { path, name, size, t });
}

// src/client/features/files/SearchPanel.jsx
var import_react13 = require("react");
function keyOf(file, match) {
  return `${file}:${match.line}:${match.column}`;
}
function matcher(query, caseSensitive, wholeWord, regex) {
  const escaped = String(query).replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
  const body = wholeWord ? `\\b${regex ? query : escaped}\\b` : regex ? query : escaped;
  try {
    return new RegExp(body, `g${caseSensitive ? "" : "i"}u`);
  } catch {
    return void 0;
  }
}
function SearchPanel({ root, onOpen, onClose, t }) {
  const [query, setQuery] = (0, import_react13.useState)("");
  const [replacement, setReplacement] = (0, import_react13.useState)("");
  const [include, setInclude] = (0, import_react13.useState)("");
  const [exclude, setExclude] = (0, import_react13.useState)("");
  const [replaceOpen, setReplaceOpen] = (0, import_react13.useState)(true);
  const [filtersOpen, setFiltersOpen] = (0, import_react13.useState)(false);
  const [preserveCase, setPreserveCase] = (0, import_react13.useState)(false);
  const [caseSensitive, setCaseSensitive] = (0, import_react13.useState)(false);
  const [wholeWord, setWholeWord] = (0, import_react13.useState)(false);
  const [regex, setRegex] = (0, import_react13.useState)(false);
  const [result, setResult] = (0, import_react13.useState)(null);
  const [busy, setBusy] = (0, import_react13.useState)(false);
  const [error, setError] = (0, import_react13.useState)("");
  const [collapsed2, setCollapsed] = (0, import_react13.useState)(() => /* @__PURE__ */ new Set());
  const [excluded, setExcluded] = (0, import_react13.useState)(() => /* @__PURE__ */ new Map());
  const input = (0, import_react13.useRef)(null);
  const options = { path: root, query, include, exclude, caseSensitive, wholeWord, regex };
  const run = async () => {
    if (query.trim() === "" || busy) return;
    setBusy(true);
    setError("");
    setExcluded(/* @__PURE__ */ new Map());
    try {
      setResult(await rpc("workspace.search", options));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };
  const replaceAll = async () => {
    if (query.trim() === "" || busy) return;
    setBusy(true);
    setError("");
    try {
      await rpc("workspace.replace", { ...options, replacement, preserveCase, excluded: [...excluded.values()] });
      setResult(await rpc("workspace.search", options));
      setExcluded(/* @__PURE__ */ new Map());
      window.dispatchEvent(new CustomEvent("dsh-remote-git-changed"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };
  (0, import_react13.useEffect)(() => {
    const focus = () => {
      input.current?.focus();
      input.current?.select();
    };
    window.addEventListener("dsh-remote-focus-search", focus);
    focus();
    return () => window.removeEventListener("dsh-remote-focus-search", focus);
  }, []);
  (0, import_react13.useEffect)(() => {
    const listener2 = (event) => {
      const action = event.detail?.action;
      if (action === "clear") {
        setQuery("");
        setResult(null);
        setExcluded(/* @__PURE__ */ new Map());
      } else if (action === "collapse") setCollapsed(new Set(result?.files.map((file) => file.path) ?? []));
      else if (action === "replace") setReplaceOpen((value) => !value);
    };
    window.addEventListener("dsh-remote-search-action", listener2);
    return () => window.removeEventListener("dsh-remote-search-action", listener2);
  });
  const toggleFile = (path) => setCollapsed((current) => {
    const next = new Set(current);
    if (next.has(path)) next.delete(path);
    else next.add(path);
    return next;
  });
  const visibleFiles = (result?.files ?? []).map((file) => ({
    ...file,
    matches: file.matches.filter((match) => !excluded.has(keyOf(file.path, match)))
  })).filter((file) => file.matches.length > 0);
  const first = visibleFiles[0]?.matches[0];
  const previewFile = first === void 0 ? void 0 : visibleFiles[0];
  const pattern = matcher(query, caseSensitive, wholeWord, regex);
  const previewAfter = previewFile !== void 0 && pattern !== void 0 ? previewFile.matches[0].text.replace(pattern, replacement) : "";
  return h(
    "div",
    { className: "drw-search-panel" },
    h(
      "div",
      { className: "drw-search-field" },
      h("input", {
        ref: input,
        className: "drw-search-input",
        placeholder: t("search.placeholder"),
        value: query,
        onChange: (event) => setQuery(event.target.value),
        onKeyDown: (event) => {
          if (event.key === "Enter") void run();
          if (event.key === "Escape") onClose();
        }
      }),
      h(
        "div",
        { className: "drw-search-inline-toggles" },
        h("button", { type: "button", className: `drw-toggle${caseSensitive ? " is-on" : ""}`, title: t("search.caseSensitive"), onClick: () => setCaseSensitive((value) => !value) }, "Aa"),
        h("button", { type: "button", className: `drw-toggle${wholeWord ? " is-on" : ""}`, title: t("search.wholeWord"), onClick: () => setWholeWord((value) => !value) }, "ab"),
        h("button", { type: "button", className: `drw-toggle${regex ? " is-on" : ""}`, title: t("search.regex"), onClick: () => setRegex((value) => !value) }, ".*")
      )
    ),
    replaceOpen ? h(
      "div",
      { className: "drw-search-field is-replace" },
      h("input", { className: "drw-search-input", placeholder: t("search.replace"), value: replacement, onChange: (event) => setReplacement(event.target.value), onKeyDown: (event) => {
        if (event.key === "Enter") void replaceAll();
      } }),
      h("button", { type: "button", className: `drw-toggle${preserveCase ? " is-on" : ""}`, title: t("search.preserveCase"), onClick: () => setPreserveCase((value) => !value) }, "AB"),
      h("button", { type: "button", className: "drw-icon-btn", title: t("search.replaceAll"), disabled: busy || replacement === "", onClick: () => void replaceAll() }, h(ReplaceIcon, { size: 14 }))
    ) : null,
    replaceOpen && replacement !== "" && previewFile !== void 0 ? h(
      "div",
      { className: "drw-search-preview" },
      h("div", { className: "drw-search-preview-line is-before" }, h("span", null, "-"), previewFile.matches[0].text),
      h("div", { className: "drw-search-preview-line is-after" }, h("span", null, "+"), previewAfter)
    ) : null,
    h(
      "div",
      { className: "drw-search-filter-toggle-row" },
      h("button", { type: "button", className: "drw-search-dots", title: t("search.filters"), onClick: () => setFiltersOpen((value) => !value) }, h(MoreIcon, { size: 14 }))
    ),
    filtersOpen ? h(
      "div",
      { className: "drw-search-filter-block" },
      h("label", null, t("search.includeLabel")),
      h("input", { className: "drw-search-filter-input", placeholder: t("search.includePlaceholder"), value: include, onChange: (event) => setInclude(event.target.value) }),
      h("label", null, t("search.excludeLabel")),
      h("input", { className: "drw-search-filter-input", placeholder: t("search.exclude"), value: exclude, onChange: (event) => setExclude(event.target.value) })
    ) : null,
    error ? h("div", { className: "drw-edit-error" }, error) : null,
    h(
      "div",
      { className: "drw-search-results" },
      result === null ? h("div", { className: "drw-search-empty" }, t("search.hint")) : visibleFiles.length === 0 ? h("div", { className: "drw-search-empty" }, t("search.noResults")) : visibleFiles.map((file) => h(
        "div",
        { key: file.path, className: "drw-search-file" },
        h(
          "button",
          { type: "button", className: "drw-search-file-name", title: file.path, onClick: () => toggleFile(file.path) },
          h("span", null, collapsed2.has(file.path) ? "\u25B8" : "\u25BE"),
          basename(file.path),
          h("span", null, file.path)
        ),
        collapsed2.has(file.path) ? null : file.matches.map((match) => {
          const key = keyOf(file.path, match);
          return h(
            "div",
            { key, className: "drw-search-match-row" },
            h(
              "button",
              { type: "button", className: "drw-search-match", onClick: () => onOpen(file.path, match.line, match.column) },
              h("span", { className: "drw-search-line" }, String(match.line)),
              h("span", { className: "drw-search-text" }, match.text)
            ),
            h("button", { type: "button", className: "drw-search-dismiss", title: t("search.dismissResult"), onClick: () => setExcluded((current) => new Map(current).set(key, { path: file.path, line: match.line, column: match.column })) }, h(CloseIcon, { size: 12 }))
          );
        })
      )),
      result?.truncated ? h("div", { className: "drw-search-empty" }, t("search.truncated")) : null
    )
  );
}

// src/client/features/git/SourceControl.jsx
var import_react14 = require("react");
function parseStatus(text) {
  const staged = [];
  const unstaged = [];
  for (const line of String(text ?? "").split("\n")) {
    if (line.length < 4) continue;
    const x = line[0];
    const y = line[1];
    let path = line.slice(3).trim();
    if (path.includes(" -> ")) path = path.split(" -> ").at(-1).trim();
    path = path.replace(/^"|"$/gu, "");
    if (x !== " " && x !== "?" && x !== "!") staged.push({ code: x, path });
    if (y !== " " && y !== "?") unstaged.push({ code: y, path });
    if (x === "?") unstaged.push({ code: "U", path });
  }
  return { staged, unstaged };
}
function fileTree(changes) {
  const root = { children: /* @__PURE__ */ new Map() };
  for (const change of changes) {
    const parts = change.path.split("/").filter(Boolean);
    let node = root;
    for (const [index, part] of parts.entries()) {
      const last = index === parts.length - 1;
      if (!node.children.has(part)) node.children.set(part, { name: part, children: /* @__PURE__ */ new Map(), change: last ? change : void 0 });
      node = node.children.get(part);
    }
  }
  return root;
}
function changeKey(path, stagedView) {
  return `${stagedView ? "s" : "u"}:${path}`;
}
function ChangeRow({ change, depth, stagedView, onOpen, onStage, onUnstage, onMenu }) {
  const [hover, setHover] = (0, import_react14.useState)(false);
  return h(
    "div",
    {
      className: "drw-tree-row drw-source-file-row",
      role: "button",
      tabIndex: 0,
      title: change.path,
      style: { paddingLeft: `${8 + depth * 14}px` },
      onMouseEnter: () => setHover(true),
      onMouseLeave: () => setHover(false),
      onClick: () => onOpen(change.path, stagedView),
      onKeyDown: (event) => {
        if (event.key === "Enter") onOpen(change.path, stagedView);
      },
      onContextMenu: (event) => onMenu(event, { type: "file", path: change.path, paths: [change.path] })
    },
    h("span", { className: "drw-tree-chevron is-empty", "aria-hidden": "true" }),
    h(FileGlyph, { name: change.path.split("/").at(-1), type: "file" }),
    h("span", { className: "drw-tree-name" }, change.path.split("/").at(-1)),
    hover ? h("button", {
      type: "button",
      className: "drw-source-hover-action",
      title: stagedView ? "Unstage" : "Stage",
      onClick: (event) => {
        event.stopPropagation();
        if (stagedView) onUnstage(change.path);
        else onStage(change.path);
      }
    }, stagedView ? h(MinusIcon, { size: 12 }) : h(PlusIcon, { size: 12 })) : null,
    h("span", { className: `drw-source-marker is-${String(change.code).toLowerCase()}`, title: change.code }, change.code)
  );
}
function collectChanges(node) {
  const paths = [];
  for (const child of node.children.values()) {
    if (child.change !== void 0) paths.push(child.change.path);
    else paths.push(...collectChanges(child));
  }
  return paths;
}
function ChangeTree({ node, depth, stagedView, expanded, toggle, onOpen, onStage, onUnstage, onMenu, prefix = "" }) {
  return [...node.children.values()].sort((a, b) => (a.change === void 0 ? 0 : 1) - (b.change === void 0 ? 0 : 1) || a.name.localeCompare(b.name)).map((child) => {
    const isDir = child.change === void 0;
    if (!isDir) {
      return h(ChangeRow, {
        key: changeKey(child.change.path, stagedView),
        change: child.change,
        depth,
        stagedView,
        onOpen,
        onStage,
        onUnstage,
        onMenu: (event, value) => onMenu(event, { ...value, paths: [child.change.path] })
      });
    }
    const open = expanded.has(child.name);
    const childPath = prefix === "" ? child.name : `${prefix}/${child.name}`;
    return h(
      "div",
      { key: `${depth}:${child.name}` },
      h(
        "div",
        {
          className: "drw-tree-row is-dir",
          role: "button",
          style: { paddingLeft: `${8 + depth * 14}px` },
          onClick: () => toggle(child.name),
          onContextMenu: (event) => onMenu(event, { type: "directory", path: childPath, paths: collectChanges(child) })
        },
        h("span", { className: `drw-tree-chevron${open ? " is-open" : ""}`, "aria-hidden": "true" }, "\u203A"),
        h(FileGlyph, { name: child.name, type: "directory", expanded: open }),
        h("span", { className: "drw-tree-name" }, child.name)
      ),
      open ? h(ChangeTree, { node: child, depth: depth + 1, stagedView, expanded, toggle, onOpen, onStage, onUnstage, onMenu, prefix: childPath }) : null
    );
  });
}
function SourceControl({ root, onOpenFile, onDiff, openGraph, t, view = "flat" }) {
  const [info, setInfo] = (0, import_react14.useState)(null);
  const [error, setError] = (0, import_react14.useState)("");
  const [busy, setBusy] = (0, import_react14.useState)(false);
  const [message, setMessage] = (0, import_react14.useState)("");
  const [expanded, setExpanded] = (0, import_react14.useState)(() => /* @__PURE__ */ new Set());
  const [collapsedGroups, setCollapsedGroups] = (0, import_react14.useState)(() => /* @__PURE__ */ new Set());
  const messageRef = (0, import_react14.useRef)(null);
  const load = (0, import_react14.useCallback)(async (silent = false) => {
    if (root === void 0) return;
    if (!silent) setBusy(true);
    setError("");
    try {
      const next = await rpc("git.info", { path: root });
      setInfo((current) => JSON.stringify(current) === JSON.stringify(next) ? current : next);
    } catch (cause) {
      setInfo(null);
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      if (!silent) setBusy(false);
    }
  }, [root]);
  (0, import_react14.useEffect)(() => {
    void load();
    const listener2 = () => {
      void load(true);
    };
    const timer = setInterval(() => {
      void load(true);
    }, 3e3);
    window.addEventListener("dsh-remote-git-changed", listener2);
    return () => {
      clearInterval(timer);
      window.removeEventListener("dsh-remote-git-changed", listener2);
    };
  }, [load]);
  const { staged, unstaged } = (0, import_react14.useMemo)(() => parseStatus(info?.status), [info]);
  (0, import_react14.useEffect)(() => {
    window.dispatchEvent(new CustomEvent("dsh-remote-scm-info", { detail: { branch: info?.branch ?? "", count: staged.length + unstaged.length } }));
  }, [info, staged.length, unstaged.length]);
  (0, import_react14.useEffect)(() => {
    const refresh = () => {
      void load();
    };
    window.addEventListener("dsh-remote-scm-refresh", refresh);
    return () => window.removeEventListener("dsh-remote-scm-refresh", refresh);
  }, [load]);
  const openDiffFile = (path, stagedView = false) => {
    if (onDiff !== void 0) onDiff(path, stagedView);
    else onOpenFile(`${root.replace(/\/+$/u, "")}/${path}`);
  };
  (0, import_react14.useEffect)(() => {
    const open = (event) => {
      if (typeof event.detail?.path !== "string") return;
      openDiffFile(event.detail.path, event.detail.staged === true);
    };
    window.addEventListener("dsh-remote-scm-open", open);
    return () => window.removeEventListener("dsh-remote-scm-open", open);
  }, [openDiffFile]);
  const run = async (action) => {
    setBusy(true);
    setError("");
    try {
      await action();
      await load();
      window.dispatchEvent(new CustomEvent("dsh-remote-git-changed"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };
  (0, import_react14.useEffect)(() => {
    const element = messageRef.current;
    if (element === null) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(140, Math.max(30, element.scrollHeight))}px`;
  }, [message]);
  if (root === void 0) return h("div", { className: "drw-left-empty" }, t("edit.noWorkspace"));
  if (info?.repo === false) {
    return h(
      "div",
      { className: "drw-source-control" },
      h("div", { className: "drw-left-empty" }, t("scm.noRepo")),
      h("button", { type: "button", className: "drw-mini-btn", disabled: busy, onClick: () => void run(() => rpc("git.init", { path: root })) }, t("scm.init"))
    );
  }
  const renderChanges = (changes, stagedView) => {
    if (view !== "tree") return changes.map((change) => h(ChangeRow, {
      key: changeKey(change.path, stagedView),
      change,
      depth: 0,
      stagedView,
      onOpen: openDiffFile,
      onStage: (path) => void run(() => rpc("git.stage", { path: root, files: [path] })),
      onUnstage: (path) => void run(() => rpc("git.unstage", { path: root, files: [path] })),
      onMenu: (event, value) => openContextMenu("remote-files.scm", { root, staged: stagedView, ...value }, event)
    }));
    return h(ChangeTree, {
      node: fileTree(changes),
      depth: 0,
      stagedView,
      expanded,
      toggle: (name) => setExpanded((current) => {
        const next = new Set(current);
        if (next.has(name)) next.delete(name);
        else next.add(name);
        return next;
      }),
      onOpen: openDiffFile,
      onStage: (path) => void run(() => rpc("git.stage", { path: root, files: [path] })),
      onUnstage: (path) => void run(() => rpc("git.unstage", { path: root, files: [path] })),
      onMenu: (event, value) => openContextMenu("remote-files.scm", { root, staged: stagedView, ...value }, event)
    });
  };
  const toggleGroup = (key) => setCollapsedGroups((current) => {
    const next = new Set(current);
    if (next.has(key)) next.delete(key);
    else next.add(key);
    return next;
  });
  const renderGroup = (key, title, changes, stagedView) => {
    const collapsed2 = collapsedGroups.has(key);
    return h(
      "div",
      { className: "drw-source-group" },
      h(
        "button",
        {
          type: "button",
          className: "drw-source-group-title",
          "aria-expanded": !collapsed2,
          onClick: () => toggleGroup(key)
        },
        h("span", { className: `drw-tree-chevron${collapsed2 ? "" : " is-open"}`, "aria-hidden": "true" }, "\u203A"),
        h("span", { className: "drw-source-group-name" }, title),
        h("span", { className: "drw-source-group-count" }, String(changes.length))
      ),
      collapsed2 ? null : renderChanges(changes, stagedView)
    );
  };
  return h(
    "div",
    { className: "drw-source-control" },
    h(
      "div",
      { className: "drw-source-commit" },
      h("textarea", { ref: messageRef, rows: 1, className: "drw-source-message", placeholder: t("scm.commitMessage"), value: message, onChange: (event) => setMessage(event.target.value) }),
      h(Button2, { size: "sm", variant: "primary", disabled: busy || message.trim() === "" || staged.length === 0, onClick: () => void run(async () => {
        await rpc("git.commitChanges", { path: root, message });
        setMessage("");
      }) }, t("scm.commit"))
    ),
    h(
      "div",
      { className: "drw-source-list" },
      staged.length > 0 ? renderGroup("staged", t("scm.staged"), staged, true) : null,
      unstaged.length > 0 ? renderGroup("unstaged", t("scm.unstaged"), unstaged, false) : null,
      staged.length === 0 && unstaged.length === 0 ? h("div", { className: "drw-left-empty" }, t("scm.clean")) : null
    ),
    error ? h("div", { className: "drw-edit-error" }, error) : null
  );
}

// src/client/features/git/GitGraphPanel.jsx
var import_react17 = require("react");

// src/client/features/git/CommitGraph.jsx
var import_react15 = require("react");
var COLORS = ["#4f8cff", "#d6a54a", "#35c46a", "#c586c0", "#e06c75", "#56b6c2", "#e5c07b", "#98c379"];
var ROW = 30;
var LANE = 16;
var DETAIL = 238;
function parseRefs(value) {
  return String(value ?? "").trim().replace(/^\(|\)$/gu, "").split(",").map((part) => part.trim()).filter(Boolean).map((part) => {
    if (part.startsWith("HEAD -> ")) return { kind: "branch", label: part.slice(8), head: true };
    if (part.startsWith("tag: ")) return { kind: "tag", label: part.slice(5) };
    if (part.startsWith("origin/")) return { kind: "remote", label: part };
    return { kind: "branch", label: part };
  });
}
function layout(commits) {
  const assigned = /* @__PURE__ */ new Map();
  const rows = [];
  let maxLane = 0;
  for (const commit of commits) {
    let lane = assigned.get(commit.hash);
    if (lane === void 0) {
      lane = 0;
      while ([...assigned.values()].includes(lane)) lane += 1;
      assigned.set(commit.hash, lane);
    }
    maxLane = Math.max(maxLane, lane);
    for (const [index, parent] of commit.parents.entries()) {
      if (assigned.has(parent)) continue;
      if (index === 0) assigned.set(parent, lane);
      else {
        let next = 0;
        while ([...assigned.values()].includes(next)) next += 1;
        assigned.set(parent, next);
        maxLane = Math.max(maxLane, next);
      }
    }
    rows.push({ ...commit, lane });
  }
  return { rows, maxLane };
}
function laneColor(lane) {
  return COLORS[lane % COLORS.length];
}
function CommitGraph({ commits, t, path, openDiff }) {
  const rows = Array.isArray(commits) ? commits : [];
  const { rows: laid, maxLane } = layout(rows);
  const [expanded, setExpanded] = (0, import_react15.useState)(null);
  const [details, setDetails] = (0, import_react15.useState)({});
  const [loading, setLoading] = (0, import_react15.useState)({});
  const [errors, setErrors] = (0, import_react15.useState)({});
  const graphWidth = Math.max(46, (maxLane + 1) * LANE + 18);
  const detailIndex = laid.findIndex((row) => row.hash === expanded);
  const topOf = (index) => index * ROW + (detailIndex !== -1 && index > detailIndex ? DETAIL : 0);
  const height = laid.length * ROW + (detailIndex === -1 ? 0 : DETAIL);
  const paths = [];
  for (const [index, row] of laid.entries()) {
    const x1 = 12 + row.lane * LANE;
    const y1 = topOf(index) + ROW / 2;
    for (const parent of row.parents) {
      const parentIndex = laid.findIndex((candidate) => candidate.hash === parent);
      if (parentIndex === -1) continue;
      const parentRow = laid[parentIndex];
      const x2 = 12 + parentRow.lane * LANE;
      const y2 = topOf(parentIndex) + ROW / 2;
      paths.push({ key: `${row.hash}-${parent}`, d: `M${x1},${y1} C${x1},${y1 + ROW / 2} ${x2},${y2 - ROW / 2} ${x2},${y2}`, color: laneColor(row.lane) });
    }
  }
  const toggle = async (row) => {
    if (expanded === row.hash) {
      setExpanded(null);
      return;
    }
    setExpanded(row.hash);
    if (details[row.hash] !== void 0) return;
    setLoading((value) => ({ ...value, [row.hash]: true }));
    try {
      const detail = await rpc("git.commit", { path, hash: row.hash });
      setDetails((value) => ({ ...value, [row.hash]: detail }));
    } catch (cause) {
      setErrors((value) => ({ ...value, [row.hash]: cause instanceof Error ? cause.message : String(cause) }));
    } finally {
      setLoading((value) => ({ ...value, [row.hash]: false }));
    }
  };
  const columns = `${graphWidth}px minmax(180px, 1fr) minmax(84px, 104px) minmax(76px, 88px) minmax(68px, 80px)`;
  const contentMinWidth = graphWidth + 408;
  return h(
    "div",
    { className: "drw-graph-table", role: "table" },
    h(
      "div",
      { className: "drw-graph-scroll" },
      h(
        "div",
        { className: "drw-graph-header", style: { gridTemplateColumns: columns, minWidth: `${contentMinWidth}px` }, role: "row" },
        h("span", null, t("git.graphColumn")),
        h("span", null, t("git.description")),
        h("span", null, t("git.date")),
        h("span", null, t("git.author")),
        h("span", null, t("git.commit"))
      ),
      h(
        "div",
        { className: "drw-graph-body", style: { height: `${Math.max(ROW, height)}px`, minWidth: `${contentMinWidth}px` } },
        h(
          "svg",
          { className: "drw-commit-svg", width: graphWidth, height: Math.max(ROW, height), viewBox: `0 0 ${graphWidth} ${Math.max(ROW, height)}`, "aria-hidden": "true" },
          paths.map((path2) => h("path", { key: path2.key, d: path2.d, fill: "none", stroke: path2.color, strokeWidth: 2, opacity: 0.92 })),
          laid.map((row, index) => h("circle", { key: row.hash, cx: 12 + row.lane * LANE, cy: topOf(index) + ROW / 2, r: 4.5, fill: laneColor(row.lane), stroke: "var(--dsw-alias-bg-layer-1)", strokeWidth: 1.5 }))
        ),
        laid.map((row, index) => h(
          "div",
          { key: row.hash },
          h(
            "div",
            {
              className: `drw-commit-row${expanded === row.hash ? " is-expanded" : ""}`,
              style: { gridTemplateColumns: columns },
              role: "button",
              tabIndex: 0,
              "aria-expanded": expanded === row.hash,
              onClick: () => void toggle(row),
              onKeyDown: (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  void toggle(row);
                }
              }
            },
            h("span", { className: "drw-commit-graph-cell" }),
            h(
              "div",
              { className: "drw-commit-desc" },
              parseRefs(row.refs).slice(0, 2).map((ref, refIndex) => h(
                "span",
                { key: `${row.hash}-${refIndex}`, className: `drw-ref drw-ref-${ref.kind}${ref.head ? " is-head" : ""}` },
                h("span", { className: "drw-ref-icon", "aria-hidden": "true" }, ref.kind === "remote" ? h(GlobeIcon, { size: 10 }) : h(BranchIcon, { size: 10 })),
                ref.label
              )),
              parseRefs(row.refs).length > 2 ? h("span", { className: "drw-ref drw-ref-more", title: parseRefs(row.refs).slice(2).map((ref) => ref.label).join(", ") }, `+${parseRefs(row.refs).length - 2}`) : null,
              h("span", { className: "drw-commit-subject", title: row.subject }, row.subject)
            ),
            h("span", { className: "drw-commit-date" }, row.date),
            h("span", { className: "drw-commit-author" }, row.author),
            h("span", { className: "drw-commit-hash" }, row.hash.slice(0, 7))
          ),
          expanded === row.hash ? h(CommitDetail, { detail: details[row.hash], loading: loading[row.hash] === true, error: errors[row.hash], t, onOpenDiff: (file) => openDiff?.(path, row.hash, file), onClose: () => setExpanded(null) }) : null
        ))
      )
    )
  );
}
function buildFileTree(files) {
  const root = { children: /* @__PURE__ */ new Map() };
  for (const file of files ?? []) {
    const segments = String(file.path).split("/").filter(Boolean);
    let node = root;
    for (const [index, segment] of segments.entries()) {
      const last = index === segments.length - 1;
      if (!node.children.has(segment)) node.children.set(segment, { name: segment, type: last ? "file" : "directory", children: /* @__PURE__ */ new Map(), file: last ? file : void 0 });
      node = node.children.get(segment);
    }
  }
  return root;
}
function FileTree2({ node, depth, collapsed: collapsed2, setCollapsed, onOpenDiff, t }) {
  return [...node.children.values()].sort((a, b) => a.type === b.type ? a.name.localeCompare(b.name) : a.type === "directory" ? -1 : 1).map((child) => {
    const path = child.file?.path ?? child.name;
    const open = !collapsed2.has(path);
    if (child.type === "directory") {
      return h(
        "div",
        { key: path, className: "drw-detail-tree-node" },
        h(
          "button",
          { type: "button", className: "drw-detail-tree-row is-dir", style: { paddingLeft: `${depth * 13 + 3}px` }, onClick: () => setCollapsed((current) => {
            const next = new Set(current);
            if (next.has(path)) next.delete(path);
            else next.add(path);
            return next;
          }) },
          h("span", { className: `drw-tree-chevron${open ? " is-open" : ""}`, "aria-hidden": "true" }, "\u203A"),
          h("span", { className: "drw-detail-tree-icon" }, "\u25B8"),
          child.name
        ),
        open ? h(FileTree2, { node: child, depth: depth + 1, collapsed: collapsed2, setCollapsed, onOpenDiff, t }) : null
      );
    }
    return h(
      "button",
      { key: path, type: "button", className: "drw-detail-tree-row is-file", style: { paddingLeft: `${depth * 13 + 20}px` }, title: child.file?.path, onClick: () => onOpenDiff?.(child.file?.path) },
      h("span", { className: "drw-detail-tree-icon" }, "\u25A4"),
      h("span", { className: "drw-detail-tree-name" }, child.name),
      h("span", { className: `drw-detail-status is-${String(child.file?.status ?? "M").toLowerCase()}` }, child.file?.status ?? "M"),
      h("span", { className: "drw-detail-counts" }, child.file?.additions > 0 ? h("span", { className: "is-add" }, `+${child.file.additions}`) : null, child.file?.deletions > 0 ? h("span", { className: "is-del" }, `-${child.file.deletions}`) : null)
    );
  });
}
function CommitDetail({ detail, loading, error, t, onOpenDiff, onClose }) {
  const [collapsed2, setCollapsed] = (0, import_react15.useState)(() => /* @__PURE__ */ new Set());
  return h(
    "div",
    { className: "drw-commit-detail" },
    h(
      "div",
      { className: "drw-commit-detail-main" },
      error ? h("div", { className: "drw-edit-error" }, error) : null,
      loading && detail === void 0 ? h("div", { className: "drw-search-empty" }, t("edit.loadingDetails")) : null,
      detail !== void 0 ? h(
        "div",
        { className: "drw-commit-detail-meta" },
        h(
          "dl",
          null,
          h("dt", null, t("git.commit")),
          h("dd", null, detail.hash),
          h("dt", null, t("git.parents")),
          h("dd", null, detail.parents.length > 0 ? detail.parents.map((hash) => h("button", { key: hash, type: "button", className: "drw-detail-link" }, hash.slice(0, 7))) : "\u2014"),
          h("dt", null, t("git.author")),
          h("dd", null, `${detail.author} <${detail.email}>`),
          h("dt", null, t("git.committer")),
          h("dd", null, `${detail.committer} <${detail.committerEmail}>`),
          h("dt", null, t("git.date")),
          h("dd", null, detail.committedAt),
          h("dt", null, t("git.message")),
          h("dd", { className: "drw-detail-message" }, detail.message)
        )
      ) : null
    ),
    h(
      "div",
      { className: "drw-commit-detail-files" },
      h("div", { className: "drw-detail-files-title" }, t("git.changedFiles"), detail?.files?.length ? ` (${detail.files.length})` : ""),
      detail?.files?.length ? h(FileTree2, { node: buildFileTree(detail.files), depth: 0, collapsed: collapsed2, setCollapsed, onOpenDiff, t }) : h("div", { className: "drw-search-empty" }, t("git.noFiles"))
    ),
    h("button", { type: "button", className: "drw-detail-close", title: t("edit.close"), onClick: onClose }, "\xD7")
  );
}

// src/client/core/workspace-path.js
function workspacePath(sessions, sessionId) {
  const info = sessionWorkingDirectory(sessions, sessionId);
  return typeof info === "string" && info.length > 0 ? info : void 0;
}
function decode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}
function parseFileAddress(address) {
  if (typeof address !== "string" || !address.startsWith("dsh-resource://file/")) return null;
  const body = address.slice("dsh-resource://file/".length).split(/[?#]/u, 1)[0];
  const segments = body.split("/").map(decode);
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
function resolveFileAddress(sessions, decoded, fallbackRoot) {
  if (decoded?.absolute === true) return decoded.path;
  if (decoded?.relative === void 0) return void 0;
  if (decoded.relative.startsWith("/") || /^[A-Za-z]:\//u.test(decoded.relative)) return decoded.relative;
  const base = workspacePath(sessions, decoded.sessionId)?.replace(/\/+$/u, "") ?? (typeof fallbackRoot === "string" ? fallbackRoot.replace(/\/+$/u, "") : void 0);
  return typeof base === "string" && base !== "" ? `${base}/${decoded.relative}` : decoded.relative;
}

// src/client/features/git/use-git-info.js
var import_react16 = require("react");
function useGitInfo(path) {
  const [info, setInfo] = (0, import_react16.useState)(null);
  const [error, setError] = (0, import_react16.useState)("");
  const load = (0, import_react16.useCallback)(async () => {
    if (path === void 0) return;
    try {
      setError("");
      setInfo(await rpc("git.info", { path }));
    } catch (cause) {
      setInfo(null);
      setError(cause instanceof Error ? cause.message : String(cause));
    }
  }, [path]);
  (0, import_react16.useEffect)(() => {
    void load();
    const listener2 = () => {
      void load();
    };
    window.addEventListener("dsh-remote-git-changed", listener2);
    return () => window.removeEventListener("dsh-remote-git-changed", listener2);
  }, [load]);
  return { info, error, reload: load };
}

// src/client/features/git/GitGraphPanel.jsx
function reachableCommits(commits, tips) {
  if (tips.length === 0) return commits;
  const byHash = new Map(commits.map((commit) => [commit.hash, commit]));
  const seen = /* @__PURE__ */ new Set();
  const queue2 = [...tips];
  while (queue2.length > 0) {
    const hash = queue2.shift();
    if (seen.has(hash)) continue;
    seen.add(hash);
    const commit = byHash.get(hash);
    if (commit === void 0) continue;
    for (const parent of commit.parents) queue2.push(parent);
  }
  return commits.filter((commit) => seen.has(commit.hash));
}
function RemoteRow({ remote, path, t, onSaved }) {
  const [url, setUrl] = (0, import_react17.useState)(remote.url);
  const [busy, setBusy] = (0, import_react17.useState)(false);
  const [error, setError] = (0, import_react17.useState)("");
  const skipSave = (0, import_react17.useRef)(false);
  (0, import_react17.useEffect)(() => {
    setUrl(remote.url);
  }, [remote.url]);
  const save = async () => {
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    if (busy || url === remote.url) return;
    setBusy(true);
    setError("");
    try {
      await rpc("git.remote.set", { path, name: remote.name, url });
      await onSaved();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };
  return h(
    "div",
    { className: "drw-remote-table-row" },
    h("span", { className: "drw-remote-name" }, remote.name),
    h("input", {
      className: "drw-remote-url",
      value: url,
      disabled: busy,
      onChange: (event) => setUrl(event.target.value),
      onBlur: () => void save(),
      onKeyDown: (event) => {
        if (event.key === "Escape") {
          skipSave.current = true;
          setUrl(remote.url);
          event.currentTarget.blur();
        }
        if (event.key === "Enter") {
          event.currentTarget.blur();
        }
      }
    }),
    h("a", { className: "drw-graph-remote-globe", href: url, target: "_blank", rel: "noreferrer", title: t("scm.openRemote") }, h(GlobeIcon, { size: 13 })),
    error !== "" ? h("div", { className: "drw-edit-error" }, error) : null
  );
}
function RemoteAddRow({ path, t, remotes, onAdded, onCancel }) {
  const [name, setName] = (0, import_react17.useState)("");
  const [url, setUrl] = (0, import_react17.useState)("");
  const [busy, setBusy] = (0, import_react17.useState)(false);
  const [error, setError] = (0, import_react17.useState)("");
  const nameRef = (0, import_react17.useRef)(null);
  (0, import_react17.useEffect)(() => {
    nameRef.current?.focus();
  }, []);
  const submit = async () => {
    if (busy) return;
    const remoteName = name.trim();
    const remoteUrl = url.trim();
    if (!/^[A-Za-z0-9._-]+$/u.test(remoteName)) {
      setError(t("scm.remoteNameInvalid"));
      return;
    }
    if (remoteUrl === "") {
      setError(t("scm.remoteUrlInvalid"));
      return;
    }
    if (remotes.some((remote) => remote.name === remoteName)) {
      setError(t("scm.remoteExists", { name: remoteName }));
      return;
    }
    setBusy(true);
    setError("");
    try {
      await rpc("git.remote.set", { path, name: remoteName, url: remoteUrl });
      await onAdded(remoteName);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };
  const keyDown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
    }
    if (event.key === "Enter") {
      event.preventDefault();
      void submit();
    }
  };
  return h(
    "div",
    { className: "drw-remote-table-row drw-remote-add-row" },
    h("input", {
      ref: nameRef,
      className: "drw-remote-name-input",
      value: name,
      disabled: busy,
      placeholder: t("scm.remoteNamePlaceholder"),
      onChange: (event) => setName(event.target.value),
      onKeyDown: keyDown
    }),
    h("input", {
      className: "drw-remote-url",
      value: url,
      disabled: busy,
      placeholder: t("scm.remoteUrlPlaceholder"),
      onChange: (event) => setUrl(event.target.value),
      onKeyDown: keyDown
    }),
    h("button", {
      type: "button",
      className: "drw-remote-add-confirm",
      title: t("scm.addRemote"),
      disabled: busy || name.trim() === "" || url.trim() === "",
      onClick: () => void submit()
    }, busy ? "\u2026" : h(PlusIcon, { size: 14 })),
    error !== "" ? h("div", { className: "drw-edit-error" }, error) : null
  );
}
function GitGraphPanel({ sessionId, sessions, t, openDiff }) {
  const path = workspacePath(sessions, sessionId);
  const { info, error, reload } = useGitInfo(path);
  const [query, setQuery] = (0, import_react17.useState)("");
  const [searchOpen, setSearchOpen] = (0, import_react17.useState)(false);
  const [showRemote, setShowRemote] = (0, import_react17.useState)(true);
  const [branch, setBranch] = (0, import_react17.useState)("");
  const [busy, setBusy] = (0, import_react17.useState)(false);
  const [fetchError, setFetchError] = (0, import_react17.useState)("");
  const [remoteOpen, setRemoteOpen] = (0, import_react17.useState)(false);
  const [remotes, setRemotes] = (0, import_react17.useState)([]);
  const [remoteError, setRemoteError] = (0, import_react17.useState)("");
  const [adding, setAdding] = (0, import_react17.useState)(false);
  const search = (0, import_react17.useRef)(null);
  (0, import_react17.useEffect)(() => {
    const listener2 = (event) => {
      const withModifier = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      if (withModifier && (event.altKey && event.shiftKey && key === "p" || !event.altKey && !event.shiftKey && key === "f")) {
        event.preventDefault();
        setSearchOpen(true);
        setTimeout(() => search.current?.focus(), 0);
      }
    };
    window.addEventListener("keydown", listener2);
    return () => window.removeEventListener("keydown", listener2);
  }, []);
  const remoteNames = (0, import_react17.useMemo)(() => {
    const known = remotes.map((remote) => remote.name).filter(Boolean);
    return known.length > 0 ? known : ["origin"];
  }, [remotes]);
  const branches = (0, import_react17.useMemo)(() => {
    const list = info?.branches ?? [];
    const isRemote = (entry) => entry.kind === "remote" || remoteNames.some((name) => entry.name.startsWith(`${name}/`));
    return showRemote ? list : list.filter((entry) => !isRemote(entry));
  }, [info, showRemote, remoteNames]);
  const commits = (0, import_react17.useMemo)(() => {
    let list = info?.commits ?? [];
    if (branch !== "") {
      const tip = (info?.branches ?? []).filter((entry) => entry.name === branch).map((entry) => entry.hash).filter(Boolean);
      list = reachableCommits(list, tip);
    }
    const needle = query.trim().toLowerCase();
    if (needle !== "") list = list.filter((commit) => `${commit.subject} ${commit.author} ${commit.hash}`.toLowerCase().includes(needle));
    return list;
  }, [info, branch, query]);
  const refreshRemotes = (0, import_react17.useCallback)(async () => {
    if (path === void 0) return;
    try {
      const list = await rpc("git.remotes", { path });
      setRemotes(Array.isArray(list) ? list : []);
    } catch (cause) {
      setRemoteError(cause instanceof Error ? cause.message : String(cause));
    }
  }, [path]);
  const openRemotes = async () => {
    setRemoteOpen(true);
    setRemoteError("");
    await refreshRemotes();
  };
  const completeAdd = async () => {
    setAdding(false);
    setRemoteError("");
    await Promise.all([refreshRemotes(), reload()]);
    setShowRemote(true);
    window.dispatchEvent(new CustomEvent("dsh-remote-git-changed"));
  };
  const fetch2 = async () => {
    if (busy) return;
    setBusy(true);
    setFetchError("");
    try {
      await rpc("git.fetch", { path });
      await reload();
    } catch (cause) {
      setFetchError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  };
  if (path === void 0) return h("div", { className: "drw-edit-empty" }, t("edit.noWorkspace"));
  return h(
    "div",
    { className: "drw-git-tab" },
    h(
      "div",
      { className: "drw-git-toolbar" },
      h("span", { className: "drw-git-label" }, t("git.branches")),
      h(
        "select",
        { className: "drw-graph-select", value: branch, onChange: (event) => setBranch(event.target.value) },
        h("option", { value: "" }, t("git.showAll")),
        branches.map((entry) => h("option", { key: entry.name, value: entry.name }, entry.name))
      ),
      h(
        "label",
        { className: "drw-git-check" },
        h("input", { type: "checkbox", checked: showRemote, onChange: (event) => setShowRemote(event.target.checked) }),
        t("git.showRemote")
      ),
      h("span", { className: "drw-edit-spacer" }),
      h(
        "div",
        { className: "drw-git-actions" },
        h("button", { type: "button", className: "drw-graph-control", title: t("scm.remotes"), onClick: () => {
          if (remoteOpen) {
            setRemoteOpen(false);
            setAdding(false);
          } else void openRemotes();
        } }, h(NetworkIcon, { size: 14 })),
        h("button", { type: "button", className: "drw-graph-control", title: t("git.fetch"), disabled: busy, onClick: () => void fetch2() }, busy ? "\u2026" : h(CloudDownloadIcon, { size: 14 })),
        h("button", { type: "button", className: "drw-graph-control", title: t("git.refresh"), onClick: () => void reload() }, h(RefreshIcon, { size: 14 }))
      )
    ),
    remoteOpen ? h(
      "div",
      { className: "drw-graph-remotes" },
      h("div", { className: "drw-remote-table-head" }, h("span", null, t("scm.remoteName")), h("span", null, t("scm.remoteUrl"))),
      remotes.map((remote) => h(RemoteRow, { key: remote.name, remote, path, t, onSaved: openRemotes })),
      remotes.length === 0 && !adding ? h("div", { className: "drw-left-empty" }, t("scm.noRemotes")) : null,
      adding ? h(RemoteAddRow, { path, t, remotes, onAdded: completeAdd, onCancel: () => setAdding(false) }) : null,
      !adding ? h("button", {
        type: "button",
        className: "drw-remote-add-entry",
        onClick: () => {
          setRemoteError("");
          setAdding(true);
        }
      }, h(PlusIcon, { size: 12 }), h("span", null, t("scm.addRemote"))) : null,
      remoteError !== "" ? h("div", { className: "drw-edit-error" }, remoteError) : null
    ) : null,
    searchOpen ? h(
      "div",
      { className: "drw-graph-search" },
      h("input", { ref: search, className: "drw-search-input", placeholder: t("git.searchPlaceholder"), value: query, onChange: (event) => setQuery(event.target.value), onKeyDown: (event) => {
        if (event.key === "Escape") setSearchOpen(false);
      } }),
      h("button", { type: "button", className: "drw-graph-control", onClick: () => setSearchOpen(false) }, h(CloseIcon, { size: 14 }))
    ) : null,
    error || fetchError ? h("div", { className: "drw-edit-error" }, error || fetchError) : null,
    h(CommitGraph, { commits, t, path, openDiff })
  );
}

// src/client/features/files/float-memory.js
var FLOAT_RECT_PREFIX = "dsh-remote-workspaces:float-rect:";
function floatRectKey(root) {
  return `${FLOAT_RECT_PREFIX}${encodeURIComponent(String(root ?? ""))}`;
}
function readFloatRect(root) {
  try {
    const value = JSON.parse(localStorage.getItem(floatRectKey(root)) ?? "null");
    return value !== null && ["x", "y", "width", "height"].every((key) => Number.isFinite(value[key])) ? value : void 0;
  } catch {
    return void 0;
  }
}
function writeFloatRect(root, rect) {
  try {
    localStorage.setItem(floatRectKey(root), JSON.stringify(rect));
  } catch {
  }
}

// src/client/core/file-open-queue.js
var pending2 = null;
function queueFileOpen(detail) {
  pending2 = detail;
  window.dispatchEvent(new CustomEvent("dsh-remote-open-address", { detail }));
}
function takeFileOpen() {
  const detail = pending2;
  pending2 = null;
  return detail;
}

// src/client/features/files/left-panel.js
var import_react18 = require("react");
var collapsed = /* @__PURE__ */ new Map();
var listeners = /* @__PURE__ */ new Set();
var keyOf2 = (root) => typeof root === "string" ? root : "";
function subscribe(listener2) {
  listeners.add(listener2);
  return () => {
    listeners.delete(listener2);
  };
}
function getLeftCollapsed(root) {
  return collapsed.get(keyOf2(root)) === true;
}
function setLeftCollapsed(root, next) {
  const key = keyOf2(root);
  if (getLeftCollapsed(root) === next) return;
  collapsed.set(key, next);
  for (const listener2 of listeners) listener2();
}
function toggleLeftCollapsed(root) {
  setLeftCollapsed(root, !getLeftCollapsed(root));
}
function useLeftCollapsed(root) {
  return (0, import_react18.useSyncExternalStore)(subscribe, () => getLeftCollapsed(root), () => false);
}

// src/client/features/files/float-fullscreen.js
var FILES_FLOAT_FULLSCREEN = "drw-files-float-fullscreen";
function filesFloat(target) {
  if (!(target instanceof Element)) return void 0;
  const float = target.closest("[data-dockkit-float]");
  return float !== null && float.querySelector("[data-drw-files-title]") !== null ? float : void 0;
}
function isFilesFloatFullscreen(host) {
  return host instanceof HTMLElement && host.classList.contains(FILES_FLOAT_FULLSCREEN);
}
function installFilesFloatFullscreen() {
  let armed;
  const onDoubleClick = (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target === null || target.closest("button") !== null) return;
    const grip = target.closest("[data-dockkit-float-grip]");
    if (grip === null) return;
    const float = filesFloat(grip);
    if (float === void 0) return;
    event.preventDefault();
    event.stopPropagation();
    float.classList.toggle(FILES_FLOAT_FULLSCREEN);
  };
  const onPointerDown = (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target === null) return;
    const float = filesFloat(target);
    if (float === void 0 || !float.classList.contains(FILES_FLOAT_FULLSCREEN)) return;
    if (target.closest("[data-dockkit-float-resize]") !== null) {
      float.classList.remove(FILES_FLOAT_FULLSCREEN);
      return;
    }
    const grip = target.closest("[data-dockkit-float-grip]");
    if (grip === null || target.closest("button") !== null) return;
    armed = { float, x: event.clientX, y: event.clientY, pointerId: event.pointerId };
  };
  const onPointerMove = (event) => {
    if (armed === void 0 || event.pointerId !== armed.pointerId) return;
    if (Math.hypot(event.clientX - armed.x, event.clientY - armed.y) < 3) return;
    armed.float.classList.remove(FILES_FLOAT_FULLSCREEN);
    armed = void 0;
  };
  const onPointerUp = (event) => {
    if (armed !== void 0 && event.pointerId === armed.pointerId) armed = void 0;
  };
  document.addEventListener("dblclick", onDoubleClick, true);
  window.addEventListener("pointerdown", onPointerDown, true);
  window.addEventListener("pointermove", onPointerMove, true);
  window.addEventListener("pointerup", onPointerUp, true);
  window.addEventListener("pointercancel", onPointerUp, true);
  return () => {
    document.removeEventListener("dblclick", onDoubleClick, true);
    window.removeEventListener("pointerdown", onPointerDown, true);
    window.removeEventListener("pointermove", onPointerMove, true);
    window.removeEventListener("pointerup", onPointerUp, true);
    window.removeEventListener("pointercancel", onPointerUp, true);
  };
}

// src/client/features/files/Breadcrumb.jsx
var import_react19 = require("react");
function Breadcrumb({ path, root, file, onOpenFile, t }) {
  const breadcrumbRef = (0, import_react19.useRef)(null);
  const measureRef = (0, import_react19.useRef)(null);
  const [menu, setMenu] = (0, import_react19.useState)(null);
  const [tree, setTree] = (0, import_react19.useState)({});
  const [expanded, setExpanded] = (0, import_react19.useState)(() => /* @__PURE__ */ new Set());
  const [loading, setLoading] = (0, import_react19.useState)(() => /* @__PURE__ */ new Set());
  const [error, setError] = (0, import_react19.useState)("");
  const [hidden, setHidden] = (0, import_react19.useState)(0);
  const relative = path === root ? "" : typeof root === "string" && path.startsWith(`${root}/`) ? path.slice(root.length + 1) : path;
  const segments = String(relative ?? "").split("/").filter(Boolean);
  const relativeOf = (value) => value === root ? "." : typeof root === "string" && value.startsWith(`${root}/`) ? value.slice(root.length + 1) : value;
  (0, import_react19.useLayoutEffect)(() => {
    const bar = breadcrumbRef.current;
    const measure = measureRef.current;
    if (bar === null || measure === null) return void 0;
    const update = () => {
      const items = [...measure.querySelectorAll("[data-crumb-measure]")];
      const widths = items.map((item) => item.getBoundingClientRect().width);
      const available = Math.max(0, bar.clientWidth - 10);
      if (widths.reduce((sum, width) => sum + width, 0) <= available) {
        setHidden(0);
        return;
      }
      let visible = 0;
      let used = 24;
      for (let index = widths.length - 1; index >= 0; index -= 1) {
        if (used + widths[index] > available) break;
        used += widths[index];
        visible += 1;
      }
      setHidden(Math.max(0, widths.length - Math.max(1, visible)));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(bar);
    if (document.fonts !== void 0) void document.fonts.ready.then(update).catch(() => {
    });
    return () => observer.disconnect();
  }, [relative, root, segments.length]);
  (0, import_react19.useEffect)(() => {
    if (menu === null) return;
    const close3 = (event) => {
      if (breadcrumbRef.current !== null && !breadcrumbRef.current.contains(event.target)) setMenu(null);
    };
    const escape = (event) => {
      if (event.key === "Escape") setMenu(null);
    };
    document.addEventListener("mousedown", close3);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close3);
      document.removeEventListener("keydown", escape);
    };
  }, [menu]);
  const load = async (directory) => {
    if (tree[directory] !== void 0 || loading.has(directory)) return;
    setLoading((current) => new Set(current).add(directory));
    try {
      const entries = await rpc("workspace.listDir", { path: directory });
      setTree((current) => ({ ...current, [directory]: entries }));
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setLoading((current) => {
        const next = new Set(current);
        next.delete(directory);
        return next;
      });
    }
  };
  const open = async (directory, event) => {
    if (menu?.dir === directory) {
      setMenu(null);
      return;
    }
    const bounds = breadcrumbRef.current?.getBoundingClientRect();
    const target = event.currentTarget.getBoundingClientRect();
    setMenu({ dir: directory, left: Math.max(0, target.left - (bounds?.left ?? 0) - 8) });
    setExpanded(/* @__PURE__ */ new Set([directory]));
    await load(directory);
  };
  const toggle = async (directory) => {
    if (expanded.has(directory)) {
      setExpanded((current) => {
        const next = new Set(current);
        next.delete(directory);
        return next;
      });
      return;
    }
    setExpanded((current) => new Set(current).add(directory));
    await load(directory);
  };
  const renderTree = (directory, depth) => {
    const entries = tree[directory];
    if (entries === void 0) return loading.has(directory) ? h("div", { className: "drw-crumb-empty" }, t("edit.loadingFiles")) : null;
    return [...entries].sort((a, b) => a.type === b.type ? a.name.localeCompare(b.name) : a.type === "directory" ? -1 : 1).map((entry) => {
      const isDir = entry.type === "directory";
      const isOpen = expanded.has(entry.path);
      return h(
        "div",
        { key: entry.path, className: "drw-crumb-node" },
        h(
          "button",
          {
            type: "button",
            className: "drw-crumb-entry",
            style: { paddingLeft: `${6 + depth * 13}px` },
            onClick: () => isDir ? void toggle(entry.path) : (onOpenFile(entry.path), setMenu(null))
          },
          h("span", { className: "drw-crumb-entry-icon" }, isDir ? "\u25B8" : ""),
          entry.name,
          isDir && loading.has(entry.path) ? h("span", { className: "drw-crumb-loading" }, "\u2026") : null
        ),
        isDir && isOpen ? renderTree(entry.path, depth + 1) : null
      );
    });
  };
  const parts = [];
  let absPrefix = root;
  for (const [index, segment] of segments.entries()) {
    absPrefix = `${absPrefix.replace(/\/+$/u, "")}/${segment}`;
    const target = absPrefix;
    const last = index === segments.length - 1;
    parts.push(h(
      "span",
      { key: target, className: `drw-crumb-item${last ? " is-file" : ""}` },
      h("button", {
        type: "button",
        className: `drw-crumb${last && file ? " is-file" : ""}`,
        title: relativeOf(target),
        onClick: (event) => {
          void open(!last || !file ? target : dirname(target), event);
        }
      }, segment),
      index < segments.length - 1 ? h("span", { className: "drw-crumb-sep", "aria-hidden": "true" }, "\u203A") : null
    ));
  }
  const menuNode = menu !== null ? h(
    "div",
    { className: "drw-crumb-menu", style: { left: `${menu.left}px` } },
    h("div", { className: "drw-crumb-menu-head", title: relativeOf(menu.dir) }, relativeOf(menu.dir)),
    error ? h("div", { className: "drw-crumb-error" }, error) : null,
    renderTree(menu.dir, 0),
    tree[menu.dir] !== void 0 && tree[menu.dir].length === 0 ? h("div", { className: "drw-crumb-empty" }, t("edit.emptyDir")) : null
  ) : null;
  const collapseTarget = hidden > 0 ? `${String(root).replace(/\/+$/u, "")}/${segments.slice(0, hidden).join("/")}` : root;
  return h(
    "div",
    { ref: breadcrumbRef, className: "drw-breadcrumbs", title: relative },
    h(
      "div",
      { ref: measureRef, className: "drw-breadcrumb-measure", "aria-hidden": "true" },
      segments.map((segment, index) => h(
        "span",
        { key: `measure-${index}`, className: "drw-breadcrumb-measure-item", "data-crumb-measure": "" },
        h("span", { className: "drw-crumb" }, segment),
        index < segments.length - 1 ? h("span", { className: "drw-crumb-sep" }, "\u203A") : null
      ))
    ),
    hidden > 0 ? h(
      "span",
      { className: "drw-crumb-item is-collapsed" },
      h("button", { type: "button", className: "drw-crumb drw-crumb-collapse", title: collapseTarget, onClick: (event) => {
        void open(collapseTarget, event);
      } }, "\u2026")
    ) : null,
    hidden > 0 ? h("span", { className: "drw-crumb-sep", "aria-hidden": "true" }, "\u203A") : null,
    parts.slice(hidden),
    menuNode
  );
}

// src/client/features/files/MarkdownPreview.jsx
function isMarkdown(path) {
  return /[.](?:md|markdown|mdx)$/iu.test(String(path ?? ""));
}
function MarkdownPreview({ text }) {
  const blocks = [];
  const lines = String(text).split(/\r?\n/u);
  let code = null;
  let paragraph = [];
  const flush = () => {
    if (paragraph.length > 0) {
      blocks.push(h("p", { key: `p${blocks.length}` }, paragraph.join(" ")));
      paragraph = [];
    }
  };
  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      flush();
      if (code === null) code = [];
      else {
        blocks.push(h("pre", { key: `c${blocks.length}` }, h("code", null, code.join("\n"))));
        code = null;
      }
      continue;
    }
    if (code !== null) {
      code.push(line);
      continue;
    }
    const heading = line.match(/^(#{1,6})\s+(.*)$/u);
    if (heading !== null) {
      flush();
      blocks.push(h(`h${heading[1].length}`, { key: `h${blocks.length}` }, heading[2]));
      continue;
    }
    if (/^\s*[-*+]\s+/u.test(line)) {
      flush();
      blocks.push(h("li", { key: `l${blocks.length}` }, line.replace(/^\s*[-*+]\s+/u, "")));
      continue;
    }
    if (line.trim() === "") {
      flush();
      continue;
    }
    paragraph.push(line);
  }
  flush();
  if (code !== null) blocks.push(h("pre", { key: "tailcode" }, h("code", null, code.join("\n"))));
  return h("div", { className: "drw-markdown-preview" }, blocks);
}

// src/client/features/files/ShortcutsHelp.jsx
function ShortcutsHelp({ t }) {
  const rows = [
    ["Ctrl+S", t("help.save")],
    ["Ctrl+F", t("help.find")],
    ["Ctrl+Alt+Shift+F", t("help.search")],
    ["Ctrl+Alt+Shift+E", t("help.files")],
    ["Ctrl+Alt+Shift+G", t("help.graph")],
    ["Ctrl+Alt+Shift+P", t("help.commitSearch")],
    ["Ctrl+W", t("help.closeTab")],
    ["Ctrl+Tab", t("help.nextTab")],
    ["Ctrl+1\u20139", t("help.selectTab")],
    ["Esc", t("help.escape")]
  ];
  return h(
    "div",
    { className: "drw-help" },
    h("div", { className: "drw-help-mark" }, "\u2318"),
    h("h1", null, t("help.title")),
    h("p", { className: "drw-help-lead" }, t("help.lead")),
    h("div", { className: "drw-help-table" }, rows.map(([keys, label]) => h(
      "div",
      { key: keys, className: "drw-help-row" },
      h("kbd", null, keys),
      h("span", null, label)
    )))
  );
}

// src/client/features/files/tab-state.js
var TAB_STATE_PREFIX = "dsh-remote-workspaces:tabs:";
var SCM_VIEW_PREFIX = "dsh-remote-workspaces:scm-view:";
function tabStateKey(root) {
  return `${TAB_STATE_PREFIX}${encodeURIComponent(String(root ?? ""))}`;
}
function scmViewKey(root) {
  return `${SCM_VIEW_PREFIX}${encodeURIComponent(String(root ?? ""))}`;
}
var GRAPH_TAB = "dsh-remote-workspaces://git-graph";
function readScmView(root) {
  try {
    return localStorage.getItem(scmViewKey(root)) === "tree" ? "tree" : "flat";
  } catch {
    return "flat";
  }
}
function readTabState(root) {
  try {
    const value = JSON.parse(localStorage.getItem(tabStateKey(root)) ?? "null");
    return value !== null && Array.isArray(value.tabs) ? value : null;
  } catch {
    return null;
  }
}
function writeTabState(root, tabs, activePath, scrolls) {
  try {
    localStorage.setItem(tabStateKey(root), JSON.stringify({
      activePath,
      tabs: tabs.map((tab) => ({
        path: tab.path,
        kind: tab.kind,
        dirty: tab.dirty === true,
        text: tab.dirty === true ? String(tab.text ?? "").slice(0, 2 * 1024 * 1024) : void 0,
        version: tab.version,
        scrollTop: scrolls.get(tab.path)?.top ?? tab.scrollTop ?? 0,
        scrollLeft: scrolls.get(tab.path)?.left ?? tab.scrollLeft ?? 0
      }))
    }));
  } catch {
  }
}
function writeScmView(root, view) {
  try {
    localStorage.setItem(scmViewKey(root), view);
  } catch {
  }
}

// src/client/features/files/EditorTabs.jsx
function EditorTabs({
  tabs,
  root,
  activePath,
  dragTab,
  dropTab,
  tabStripRef,
  markdownPreview,
  onActivate,
  onClose,
  onMoveTab,
  onDragTab,
  onDropTab,
  onTogglePreview,
  t
}) {
  return h(
    "div",
    { className: "drw-editor-tabs" },
    h(
      "div",
      {
        ref: tabStripRef,
        className: "drw-tab-strip",
        onWheel: (event) => {
          event.currentTarget.scrollLeft += event.deltaY;
        }
      },
      tabs.map((entry) => h(
        "div",
        {
          key: entry.path,
          className: `drw-editor-tab${entry.path === activePath ? " is-active" : ""}${dragTab === entry.path ? " is-dragging" : ""}${dragTab !== null && dropTab === entry.path && dragTab !== entry.path ? " is-drop-target" : ""}`,
          role: "tab",
          tabIndex: 0,
          draggable: true,
          title: entry.path,
          onClick: () => onActivate(entry),
          onKeyDown: (event) => {
            if (event.key === "Enter") onActivate(entry);
          },
          onContextMenu: (event) => openContextMenu("remote-files.tabs", { root, path: entry.path, paths: tabs.map((tab) => tab.path), activePath }, event),
          onDragStart: (event) => {
            onDragTab(entry.path);
            onDropTab(null);
            event.dataTransfer.effectAllowed = "move";
            event.dataTransfer.setData("application/x-dsh-remote-tab", entry.path);
            event.dataTransfer.setData("text/plain", entry.path);
          },
          onDragOver: (event) => {
            if (dragTab === null || dragTab === entry.path) return;
            event.preventDefault();
            event.dataTransfer.dropEffect = "move";
            onDropTab(entry.path);
          },
          onDrop: (event) => {
            const from = dragTab ?? event.dataTransfer.getData("application/x-dsh-remote-tab");
            if (from === "") return;
            event.preventDefault();
            event.stopPropagation();
            onMoveTab(from, entry.path);
            onDragTab(null);
            onDropTab(null);
          },
          onDragEnd: () => {
            onDragTab(null);
            onDropTab(null);
          }
        },
        h("span", { className: "drw-tab-name" }, entry.path === GRAPH_TAB ? t("git.graph") : basename(entry.path)),
        entry.dirty === true ? h("button", { type: "button", className: "drw-tab-dirty", title: t("edit.unsaved"), onClick: (event) => onClose(entry, event) }, "") : h("button", { type: "button", className: "drw-tab-close", title: t("edit.close"), onClick: (event) => onClose(entry, event) }, h(CloseIcon, { size: 12 }))
      )),
      tabs.length === 0 ? h("span", { className: "drw-tabs-empty" }, t("edit.noFile")) : null
    ),
    h(
      "div",
      { className: "drw-tab-actions" },
      onTogglePreview !== void 0 ? h("button", {
        type: "button",
        className: `drw-mini-btn${markdownPreview ? " is-on" : ""}`,
        title: markdownPreview ? t("edit.edit") : t("edit.preview"),
        onClick: onTogglePreview
      }, markdownPreview ? t("edit.edit") : t("edit.preview")) : null
    )
  );
}

// src/client/features/files/WorkspaceEditor.jsx
var floatAdjustedPanes = /* @__PURE__ */ new Set();
function WorkspaceEditor({ sessionId, sessions, t, useTabInfo, floatTab, dockTab, openDiff, openWorkingDiff }) {
  const root = workspacePath(sessions, sessionId);
  const tabInfo = (() => {
    try {
      return useTabInfo?.();
    } catch {
      return void 0;
    }
  })();
  const tab = tabInfo?.tab;
  const floating = tabInfo?.panel?.isFloating === true;
  const navigation = tab?.navigation;
  const decoded = parseFileAddress(navigation?.address);
  const addressPath = resolveFileAddress(sessions, decoded, root);
  const initial = typeof addressPath === "string" ? addressPath : typeof navigation?.params?.openPath === "string" ? navigation.params.openPath : void 0;
  const [tabs, setTabs] = (0, import_react20.useState)([]);
  const [activePath, setActivePath] = (0, import_react20.useState)(null);
  const [dragTab, setDragTab] = (0, import_react20.useState)(null);
  const [dropTab, setDropTab] = (0, import_react20.useState)(null);
  const [treeRoot, setTreeRoot] = (0, import_react20.useState)(root);
  const [treeVersion, setTreeVersion] = (0, import_react20.useState)(0);
  const [busy, setBusy] = (0, import_react20.useState)(false);
  const [error, setError] = (0, import_react20.useState)("");
  const [sections, setSections] = (0, import_react20.useState)({ explorer: true, search: false, scm: false });
  const [scmInfo, setScmInfo] = (0, import_react20.useState)({ branch: "", count: 0 });
  const [scmView, setScmView] = (0, import_react20.useState)(() => readScmView(root));
  const scmViewRootRef = (0, import_react20.useRef)(root);
  const [scmBranches, setScmBranches] = (0, import_react20.useState)([]);
  const [branchOpen, setBranchOpen] = (0, import_react20.useState)(false);
  const [scmBusy, setScmBusy] = (0, import_react20.useState)(false);
  const branchRef = (0, import_react20.useRef)(null);
  const [sectionFlex, setSectionFlex] = (0, import_react20.useState)({ explorer: 2, search: 1, scm: 1 });
  const [leftWidth, setLeftWidth] = (0, import_react20.useState)(260);
  const leftDrag = (0, import_react20.useRef)(null);
  const sectionDrag = (0, import_react20.useRef)(null);
  const scrolls = (0, import_react20.useRef)(/* @__PURE__ */ new Map());
  const tabsRef = (0, import_react20.useRef)([]);
  const activeRef = (0, import_react20.useRef)(null);
  const rootRef = (0, import_react20.useRef)(root);
  const initialRef = (0, import_react20.useRef)(initial);
  const restoredRef = (0, import_react20.useRef)(false);
  const persistTimer = (0, import_react20.useRef)(null);
  const panelRef = (0, import_react20.useRef)(null);
  const leftRef = (0, import_react20.useRef)(null);
  const tabStripRef = (0, import_react20.useRef)(null);
  tabsRef.current = tabs;
  activeRef.current = activePath;
  rootRef.current = root;
  initialRef.current = initial;
  const [reveal, setReveal] = (0, import_react20.useState)({ line: void 0, column: void 0, nonce: 0 });
  const revealAt = (line, column) => setReveal((current) => ({ line, column, nonce: (current.nonce ?? 0) + 1 }));
  const leftCollapsed = useLeftCollapsed(root);
  const [markdownPreview, setMarkdownPreview] = (0, import_react20.useState)(false);
  const [minimap, setMinimap2] = useMinimap();
  const opening = (0, import_react20.useRef)(false);
  const openFileRef = (0, import_react20.useRef)(null);
  const active = tabs.find((entry) => entry.path === activePath);
  (0, import_react20.useEffect)(() => {
    if (typeof root !== "string" || panelRef.current === null) return void 0;
    const host = panelRef.current.closest("[data-dockkit-float]");
    if (!(host instanceof HTMLElement)) return void 0;
    const paneId = host.getAttribute("data-dockkit-float") ?? tabInfo?.panel?.id;
    const tabId = tab?.id ?? host.getAttribute("data-dockkit-content") ?? host.querySelector("[data-dockkit-tab]")?.getAttribute("data-dockkit-tab");
    if (tabId === void 0) return void 0;
    const measure = () => {
      if (isFilesFloatFullscreen(host)) return void 0;
      const rect = host.getBoundingClientRect();
      return { x: rect.left, y: rect.top, width: rect.width, height: rect.height };
    };
    const current = measure();
    const saved = readFloatRect(root);
    if (current !== void 0) {
      if (saved !== void 0 && ["x", "y", "width", "height"].some((key) => Math.abs(saved[key] - current[key]) > 2)) {
        const key = `${root}:${tabId}:${saved.x}:${saved.y}:${saved.width}:${saved.height}`;
        if (paneId !== void 0 && dockTab !== void 0 && floatTab !== void 0 && !floatAdjustedPanes.has(key)) {
          floatAdjustedPanes.add(key);
          dockTab(paneId);
          setTimeout(() => floatTab(tabId, saved), 0);
          return void 0;
        }
      }
      if (saved === void 0) writeFloatRect(root, current);
    }
    let timer;
    let first = true;
    const scheduleSave = () => {
      if (first) {
        first = false;
        return;
      }
      if (timer !== void 0) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = void 0;
        const rect = measure();
        if (rect !== void 0) writeFloatRect(root, rect);
      }, 150);
    };
    const observer = new ResizeObserver(scheduleSave);
    const mutation = new MutationObserver(scheduleSave);
    observer.observe(host);
    mutation.observe(host, { attributes: true, attributeFilter: ["style", "data-dockkit-float"] });
    return () => {
      if (timer !== void 0) clearTimeout(timer);
      observer.disconnect();
      mutation.disconnect();
    };
  }, [root, floating, tab?.id, tabInfo?.panel?.id, dockTab, floatTab]);
  (0, import_react20.useEffect)(() => {
    setTreeRoot(root);
    setTabs([]);
    setActivePath(null);
    setError("");
    restoredRef.current = false;
    let cancelled = false;
    const saved = readTabState(root);
    if (saved === null || saved.tabs.length === 0) {
      restoredRef.current = true;
      if (typeof initialRef.current === "string") {
        const target = initialRef.current;
        setTimeout(() => {
          void openFileRef.current?.(target);
        }, 0);
      }
      return void 0;
    }
    void Promise.all(saved.tabs.map(async (entry) => {
      if (typeof entry.path !== "string") return void 0;
      if (entry.path === GRAPH_TAB || entry.kind === "graph") return { path: GRAPH_TAB, kind: "graph", text: "", dirty: false };
      try {
        const info = await rpc("workspace.stat", { path: entry.path });
        let kind = fileKind(entry.path);
        if (kind === "unknown") {
          try {
            const value = await rpc("workspace.readFile", { path: entry.path });
            kind = "text";
            return { path: entry.path, kind, size: info?.size, version: value.version, text: value.text, dirty: false, scrollTop: entry.scrollTop, scrollLeft: entry.scrollLeft };
          } catch {
            kind = "binary";
          }
        }
        if (kind === "text") {
          if (entry.dirty === true && typeof entry.text === "string") return { path: entry.path, kind, size: info?.size, version: entry.version, text: entry.text, dirty: true, scrollTop: entry.scrollTop, scrollLeft: entry.scrollLeft };
          const value = await rpc("workspace.readFile", { path: entry.path });
          return { path: entry.path, kind, size: info?.size, version: value.version, text: value.text, dirty: false, scrollTop: entry.scrollTop, scrollLeft: entry.scrollLeft };
        }
        return { path: entry.path, kind, size: info?.size, version: info?.version, text: "", dirty: false, scrollTop: entry.scrollTop, scrollLeft: entry.scrollLeft };
      } catch {
        return void 0;
      }
    })).then((restored) => {
      if (cancelled) return;
      const alive = restored.filter(Boolean);
      if (alive.length === 0) {
        restoredRef.current = true;
        const target2 = initialRef.current;
        if (typeof target2 === "string") {
          setActivePath(target2);
          setTimeout(() => {
            void openFileRef.current?.(target2);
          }, 0);
        }
        return;
      }
      restoredRef.current = true;
      setTabs(alive);
      const target = initialRef.current;
      if (typeof target === "string") {
        setActivePath(target);
        setTimeout(() => {
          void openFileRef.current?.(target);
        }, 0);
      } else {
        setActivePath(alive.some((entry) => entry.path === saved.activePath) ? saved.activePath : alive[0].path);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [root]);
  const openGraph = (0, import_react20.useCallback)(() => {
    setTabs((current) => current.some((entry) => entry.path === GRAPH_TAB) ? current : [...current, { path: GRAPH_TAB, kind: "graph", text: "", dirty: false }]);
    setActivePath(GRAPH_TAB);
    setSections((value) => ({ ...value, scm: true }));
  }, []);
  const updateTab = (0, import_react20.useCallback)((path, patch) => {
    setTabs((current) => current.map((entry) => entry.path === path ? { ...entry, ...patch } : entry));
  }, []);
  const moveTab = (from, to) => {
    setTabs((current) => {
      const fromIndex = current.findIndex((entry) => entry.path === from);
      const toIndex = current.findIndex((entry) => entry.path === to);
      if (fromIndex < 0 || toIndex < 0 || fromIndex === toIndex) return current;
      const next = [...current];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };
  const openFile = (0, import_react20.useCallback)(async (target, line, column) => {
    const existing = tabsRef.current.find((entry) => entry.path === target);
    if (existing !== void 0) {
      setActivePath(target);
      revealAt(line, column);
      return;
    }
    if (opening.current) return;
    opening.current = true;
    setBusy(true);
    setError("");
    try {
      const info = await rpc("workspace.stat", { path: target });
      let kind = fileKind(target);
      if (kind === "unknown") {
        try {
          const value = await rpc("workspace.readFile", { path: target });
          const opened = { path: target, kind: "text", size: info?.size, version: value.version, text: value.text, dirty: false };
          setTabs((current) => current.some((entry) => entry.path === target) ? current : [...current, opened]);
          setActivePath(target);
          revealAt(line, column);
          return;
        } catch {
          kind = "binary";
        }
      }
      if (kind === "text") {
        const value = await rpc("workspace.readFile", { path: target });
        const opened = { path: target, kind, size: info?.size, version: value.version, text: value.text, dirty: false };
        setTabs((current) => current.some((entry) => entry.path === target) ? current : [...current, opened]);
      } else {
        const opened = { path: target, kind, size: info?.size, version: info?.version, text: "", dirty: false };
        setTabs((current) => current.some((entry) => entry.path === target) ? current : [...current, opened]);
      }
      setActivePath(target);
      revealAt(line, column);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      opening.current = false;
      setBusy(false);
    }
  }, []);
  openFileRef.current = openFile;
  (0, import_react20.useEffect)(() => {
    const handle = (detail) => {
      const address = typeof detail.address === "string" ? detail.address : void 0;
      const decodedAddress = parseFileAddress(address);
      const target = resolveFileAddress(sessions, decodedAddress, root);
      if (typeof target === "string") void openFile(target);
      else if (typeof detail.params?.openPath === "string") void openFile(detail.params.openPath);
    };
    const listener2 = (event) => handle(takeFileOpen() ?? event.detail ?? {});
    window.addEventListener("dsh-remote-open-address", listener2);
    const pending4 = takeFileOpen();
    if (pending4 !== null) handle(pending4);
    return () => window.removeEventListener("dsh-remote-open-address", listener2);
  }, [openFile, root, sessions]);
  (0, import_react20.useEffect)(() => {
    const openSearch = () => setSections((value) => ({ ...value, search: true }));
    window.addEventListener("dsh-remote-open-search", openSearch);
    const listener2 = (event) => {
      const key = event.key.toLowerCase();
      if (!(panelRef.current?.contains(document.activeElement) === true)) return;
      if ((event.ctrlKey || event.metaKey) && event.altKey && event.shiftKey && key === "f") {
        event.preventDefault();
        setSections((value) => ({ ...value, search: true }));
      }
    };
    window.addEventListener("keydown", listener2);
    return () => {
      window.removeEventListener("dsh-remote-open-search", openSearch);
      window.removeEventListener("keydown", listener2);
    };
  }, []);
  (0, import_react20.useEffect)(() => {
    sectionDrag.current = null;
  }, [sections]);
  (0, import_react20.useEffect)(() => {
    const listener2 = (event) => setScmInfo({ branch: event.detail?.branch ?? "", count: event.detail?.count ?? 0 });
    window.addEventListener("dsh-remote-scm-info", listener2);
    return () => window.removeEventListener("dsh-remote-scm-info", listener2);
  }, []);
  (0, import_react20.useEffect)(() => {
    if (typeof root !== "string") return void 0;
    let active2 = true;
    const load = async () => {
      try {
        const info = await rpc("git.info", { path: root });
        if (!active2) return;
        const count = String(info?.status ?? "").split("\n").filter(Boolean).length;
        const branch = info?.branch ?? "";
        setScmInfo((current) => current.branch === branch && current.count === count ? current : { branch, count });
        const nextBranches = (info?.branches ?? []).filter((entry) => !entry.name.startsWith("origin/"));
        setScmBranches((current) => JSON.stringify(current) === JSON.stringify(nextBranches) ? current : nextBranches);
      } catch {
      }
    };
    void load();
    const timer = setInterval(() => {
      void load();
    }, 3e3);
    const changed = () => {
      void load();
    };
    window.addEventListener("dsh-remote-git-changed", changed);
    return () => {
      active2 = false;
      clearInterval(timer);
      window.removeEventListener("dsh-remote-git-changed", changed);
    };
  }, [root]);
  (0, import_react20.useEffect)(() => {
    if (!branchOpen) return void 0;
    const close4 = (event) => {
      if (branchRef.current !== null && !branchRef.current.contains(event.target)) setBranchOpen(false);
    };
    document.addEventListener("mousedown", close4);
    return () => document.removeEventListener("mousedown", close4);
  }, [branchOpen]);
  (0, import_react20.useEffect)(() => {
    const graphKey = (event) => {
      if (!(event.ctrlKey || event.metaKey) || !event.altKey || !event.shiftKey || event.key.toLowerCase() !== "g" || panelRef.current?.contains(document.activeElement) !== true) return;
      event.preventDefault();
      openGraph();
    };
    window.addEventListener("keydown", graphKey);
    const find = (event) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== "f" || panelRef.current?.contains(document.activeElement) !== true) return;
      event.preventDefault();
      event.stopPropagation();
      const monaco = globalThis.monaco;
      const focused = monaco?.editor?.getEditors?.().find((editor) => editor.hasTextFocus?.());
      if (focused !== void 0) focused.getAction?.("actions.find")?.run();
      else {
        setSections((value) => ({ ...value, search: true }));
        setTimeout(() => window.dispatchEvent(new CustomEvent("dsh-remote-focus-search")), 30);
      }
    };
    window.addEventListener("keydown", find, true);
    return () => {
      window.removeEventListener("keydown", graphKey);
      window.removeEventListener("keydown", find, true);
    };
  }, [openGraph]);
  const save = (0, import_react20.useCallback)(async (target = active) => {
    if (target === void 0 || target.kind !== "text" || target.dirty !== true) return;
    setBusy(true);
    setError("");
    try {
      await rpc("workspace.writeFile", { path: target.path, text: target.text, version: target.version });
      const value = await rpc("workspace.readFile", { path: target.path });
      updateTab(target.path, { ...value, kind: "text", text: value.text, dirty: false });
      window.dispatchEvent(new CustomEvent("dsh-remote-git-changed"));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : String(cause));
    } finally {
      setBusy(false);
    }
  }, [active, updateTab]);
  const removeTab = (target) => {
    setTabs((current) => {
      const index = current.findIndex((entry) => entry.path === target.path);
      const next = current.filter((entry) => entry.path !== target.path);
      if (activePath === target.path) setActivePath(next[Math.min(index, next.length - 1)]?.path ?? null);
      return next;
    });
  };
  const close3 = (target, event) => {
    event?.stopPropagation();
    if (target.dirty !== true) {
      removeTab(target);
      return;
    }
    void confirmDialog({
      title: t("edit.unsaved"),
      description: t("edit.discardChanges"),
      confirmLabel: t("common.discard"),
      cancelLabel: t("common.cancel")
    }).then((confirmed) => {
      if (confirmed) removeTab(target);
    });
  };
  (0, import_react20.useEffect)(() => {
    const removePaths = (paths, skipConfirm = false) => {
      const remove = new Set(paths);
      const targets = tabsRef.current.filter((entry) => remove.has(entry.path));
      if (targets.length === 0) return;
      const apply = () => setTabs((current) => {
        const active2 = activeRef.current;
        const index = current.findIndex((entry) => entry.path === active2);
        const next = current.filter((entry) => !remove.has(entry.path));
        if (remove.has(active2)) setActivePath(next[Math.min(Math.max(index, 0), next.length - 1)]?.path ?? null);
        return next;
      });
      const dirty = targets.filter((entry) => entry.dirty === true).length;
      if (skipConfirm || dirty === 0) {
        apply();
        return;
      }
      void confirmDialog({
        title: t("edit.unsaved"),
        description: t("menu.tab.discardMany", { count: dirty }),
        confirmLabel: t("common.discard"),
        cancelLabel: t("common.cancel")
      }).then((confirmed) => {
        if (confirmed) apply();
      });
    };
    const onTabCommand = (event) => {
      const detail = event.detail ?? {};
      const path = detail.path;
      if (detail.action === "close") {
        const target = tabsRef.current.find((entry) => entry.path === path);
        if (target === void 0) return;
        if (target.dirty !== true) {
          removePaths([path], true);
          return;
        }
        void confirmDialog({
          title: t("edit.unsaved"),
          description: t("edit.discardChanges"),
          confirmLabel: t("common.discard"),
          cancelLabel: t("common.cancel")
        }).then((confirmed) => {
          if (confirmed) removePaths([path], true);
        });
        return;
      }
      if (detail.action === "close-paths" && Array.isArray(detail.paths)) {
        removePaths(detail.paths);
        return;
      }
      if (detail.action === "close-saved") {
        removePaths(tabsRef.current.filter((entry) => entry.dirty !== true).map((entry) => entry.path), true);
        return;
      }
      if (detail.action === "save") {
        const target = tabsRef.current.find((entry) => entry.path === path);
        if (target !== void 0) void save(target);
      }
    };
    const onFileDeleted = (event) => {
      const path = event.detail?.path;
      if (typeof path !== "string") return;
      removePaths(tabsRef.current.filter((entry) => event.detail?.isDirectory === true ? entry.path === path || entry.path.startsWith(`${path}/`) : entry.path === path).map((entry) => entry.path), true);
    };
    const onFileRenamed = (event) => {
      const from = event.detail?.from;
      const to = event.detail?.to;
      if (typeof from !== "string" || typeof to !== "string") return;
      const isDirectory = event.detail?.isDirectory === true;
      const map = (path) => path === from ? to : isDirectory && path.startsWith(`${from}/`) ? `${to}${path.slice(from.length)}` : path;
      setTabs((current) => current.map((entry) => ({ ...entry, path: map(entry.path) })));
      setActivePath((current) => current === null ? null : map(current));
    };
    window.addEventListener("dsh-remote-tab-menu", onTabCommand);
    window.addEventListener("dsh-remote-file-deleted", onFileDeleted);
    window.addEventListener("dsh-remote-file-renamed", onFileRenamed);
    return () => {
      window.removeEventListener("dsh-remote-tab-menu", onTabCommand);
      window.removeEventListener("dsh-remote-file-deleted", onFileDeleted);
      window.removeEventListener("dsh-remote-file-renamed", onFileRenamed);
    };
  }, [save, t]);
  (0, import_react20.useEffect)(() => {
    const handler = (event) => {
      const panel = panelRef.current;
      if (panel === null || panel.offsetParent === null) return;
      if (document.querySelector("dialog[open]") !== null) return;
      if (!(event.ctrlKey || event.metaKey)) return;
      const key = event.key.toLowerCase();
      const currentTabs = tabsRef.current;
      const activeId = activeRef.current;
      const stop = () => {
        event.preventDefault();
        event.stopPropagation();
        event.stopImmediatePropagation?.();
      };
      if (key === "w") {
        stop();
        const target = currentTabs.find((entry) => entry.path === activeId);
        if (target !== void 0) close3(target, event);
        return;
      }
      if (!panel.contains(document.activeElement)) return;
      if (key === "tab" || key === "pagedown" || key === "pageup") {
        if (currentTabs.length === 0) return;
        stop();
        const index = Math.max(0, currentTabs.findIndex((entry) => entry.path === activeId));
        const backwards = event.shiftKey || key === "pageup";
        const next = (index + (backwards ? -1 : 1) + currentTabs.length) % currentTabs.length;
        setActivePath(currentTabs[next].path);
        return;
      }
      if (/^[1-9]$/u.test(key)) {
        const target = currentTabs[Number(key) - 1];
        if (target === void 0) return;
        stop();
        setActivePath(target.path);
      }
    };
    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, [close3]);
  (0, import_react20.useEffect)(() => {
    const guard = (event) => {
      if (!tabsRef.current.some((entry) => entry.dirty === true)) return;
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, []);
  (0, import_react20.useEffect)(() => {
    setMarkdownPreview(isMarkdown(activePath));
  }, [activePath]);
  (0, import_react20.useEffect)(() => {
    if (scmViewRootRef.current !== root) {
      scmViewRootRef.current = root;
      setScmView(readScmView(root));
      return;
    }
    if (typeof root !== "string" || root === "") return;
    writeScmView(root, scmView);
  }, [scmView, root]);
  (0, import_react20.useEffect)(() => {
    const strip = tabStripRef.current;
    if (strip === null) return;
    const activeTab = strip.querySelector(".drw-editor-tab.is-active");
    if (activeTab === null) return;
    const left = activeTab.offsetLeft;
    const right = left + activeTab.offsetWidth;
    if (left < strip.scrollLeft) strip.scrollLeft = Math.max(0, left - 8);
    else if (right > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = right - strip.clientWidth + 8;
  }, [activePath, tabs]);
  const persistNow = () => {
    if (typeof rootRef.current !== "string") return;
    if (!restoredRef.current) return;
    writeTabState(rootRef.current, tabsRef.current, activeRef.current, scrolls.current);
  };
  const schedulePersist = () => {
    if (!restoredRef.current) return;
    if (persistTimer.current !== null) clearTimeout(persistTimer.current);
    persistTimer.current = setTimeout(() => {
      persistTimer.current = null;
      persistNow();
    }, 180);
  };
  (0, import_react20.useEffect)(() => {
    tabsRef.current = tabs;
    activeRef.current = activePath;
    schedulePersist();
  }, [tabs, activePath]);
  (0, import_react20.useEffect)(() => () => {
    if (persistTimer.current !== null) clearTimeout(persistTimer.current);
    persistNow();
  }, []);
  const startLeftResize = (event) => {
    event.preventDefault();
    leftDrag.current = { x: event.clientX, width: leftWidth };
    const move = (moveEvent) => setLeftWidth(Math.max(180, Math.min(560, leftDrag.current.width + moveEvent.clientX - leftDrag.current.x)));
    const stop = () => {
      leftDrag.current = null;
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", stop);
    };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", stop, { once: true });
  };
  const toggleSection = (id) => setSections((value) => ({ ...value, [id]: !value[id] }));
  const startSectionResize = (id, event) => {
    const order = ["explorer", "search", "scm"].filter((key) => sections[key]);
    const next = order[order.indexOf(id) + 1];
    if (next === void 0) return;
    event.preventDefault();
    const totalWeight = order.reduce((sum, key) => sum + sectionFlex[key], 0);
    const expandedHeight = [...leftRef.current?.querySelectorAll(".drw-left-section.is-open") ?? []].reduce((sum, element) => sum + element.getBoundingClientRect().height, 0);
    const drag = { id, next, y: event.clientY, weights: { ...sectionFlex }, scale: totalWeight / Math.max(1, expandedHeight) };
    sectionDrag.current = drag;
    const move = (moveEvent) => {
      const delta = (moveEvent.clientY - drag.y) * drag.scale;
      setSectionFlex((value) => ({ ...value, [drag.id]: Math.max(0.35, drag.weights[drag.id] + delta), [drag.next]: Math.max(0.35, drag.weights[drag.next] - delta) }));
    };
    const stop = () => {
      sectionDrag.current = null;
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerup", stop);
    };
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerup", stop, { once: true });
  };
  if (typeof root !== "string" || root.length === 0) {
    return h("div", { className: "drw-edit-empty" }, t("edit.noWorkspace"));
  }
  const renderExplorer = () => h(FileTree, {
    root: treeRoot,
    activePath,
    onOpen: (target) => void openFile(target),
    onChanged: () => setTreeVersion((value) => value + 1),
    refreshKey: treeVersion,
    t
  });
  const sectionDefs = [
    { id: "explorer", label: t("explorer.title"), body: renderExplorer },
    { id: "search", label: t("search.title"), body: () => h(SearchPanel, { root, onOpen: openFile, onClose: () => setSections((value) => ({ ...value, search: false })), t }) },
    { id: "scm", label: t("scm.title"), body: () => h(SourceControl, { root, onOpenFile: (target) => void openFile(target), onDiff: (target, staged) => openWorkingDiff?.(root, target, staged), openGraph, t, view: scmView }) }
  ];
  const expandedSections = sectionDefs.filter((section) => sections[section.id]);
  return h(
    "div",
    { ref: panelRef, className: "drw-edit-panel" },
    h(
      "div",
      { className: `drw-edit-body${leftCollapsed ? " is-left-collapsed" : ""}` },
      h(
        "div",
        { ref: leftRef, className: "drw-left", style: { width: `${leftWidth}px` } },
        sectionDefs.map((section) => h(
          "div",
          { key: section.id, className: `drw-left-section${sections[section.id] ? " is-open" : ""}`, style: sections[section.id] ? { flex: `${sectionFlex[section.id]} 1 0` } : { flex: "none" } },
          h(
            "div",
            { className: "drw-left-head" },
            h(
              "button",
              {
                type: "button",
                className: "drw-left-head-main",
                onClick: () => toggleSection(section.id),
                "aria-expanded": sections[section.id]
              },
              h("span", { className: "drw-left-chevron" }, sections[section.id] ? h(ChevronDownIcon, { size: 12 }) : h(ChevronRightIcon, { size: 12 })),
              h("span", { className: "drw-left-label" }, section.label)
            ),
            section.id === "scm" && scmInfo.branch !== "" ? h(
              "span",
              { className: "drw-scm-branch" },
              h("span", { className: "drw-scm-branch-icon" }, h(BranchIcon, { size: 12 })),
              scmInfo.branch,
              scmInfo.count > 0 ? h("span", { className: "drw-scm-branch-count" }, ` \xB7 ${scmInfo.count}`) : null
            ) : null,
            section.id === "explorer" ? h(
              "div",
              { className: "drw-left-head-actions" },
              h("button", { type: "button", className: "drw-mini-btn", title: t("explorer.newFile"), onClick: (event) => {
                event.stopPropagation();
                setSections((value) => ({ ...value, explorer: true }));
                setTimeout(() => window.dispatchEvent(new CustomEvent("dsh-remote-explorer-action", { detail: { action: "newFile" } })), 40);
              } }, h(PlusIcon, { size: 14 })),
              h("button", { type: "button", className: "drw-mini-btn", title: t("explorer.newFolder"), onClick: (event) => {
                event.stopPropagation();
                setSections((value) => ({ ...value, explorer: true }));
                setTimeout(() => window.dispatchEvent(new CustomEvent("dsh-remote-explorer-action", { detail: { action: "newFolder" } })), 40);
              } }, h(FolderPlusIcon, { size: 14 })),
              h("button", { type: "button", className: "drw-mini-btn", title: t("explorer.collapseAll"), onClick: (event) => {
                event.stopPropagation();
                window.dispatchEvent(new CustomEvent("dsh-remote-explorer-action", { detail: { action: "collapse" } }));
              } }, h(CollapseIcon, { size: 14 }))
            ) : null,
            section.id === "search" ? h(
              "div",
              { className: "drw-left-head-actions" },
              h("button", { type: "button", className: "drw-mini-btn", title: t("search.clear"), onClick: (event) => {
                event.stopPropagation();
                window.dispatchEvent(new CustomEvent("dsh-remote-search-action", { detail: { action: "clear" } }));
              } }, h(CloseIcon, { size: 14 })),
              h("button", { type: "button", className: "drw-mini-btn", title: t("search.collapseAll"), onClick: (event) => {
                event.stopPropagation();
                window.dispatchEvent(new CustomEvent("dsh-remote-search-action", { detail: { action: "collapse" } }));
              } }, h(CollapseIcon, { size: 14 })),
              h("button", { type: "button", className: "drw-mini-btn", title: t("search.toggleReplace"), onClick: (event) => {
                event.stopPropagation();
                window.dispatchEvent(new CustomEvent("dsh-remote-search-action", { detail: { action: "replace" } }));
              } }, h(ReplaceIcon, { size: 14 }))
            ) : null,
            section.id === "scm" ? h(
              "div",
              { className: "drw-left-head-actions" },
              h("button", { type: "button", className: "drw-mini-btn", title: t("scm.toggleView"), onClick: (event) => {
                event.stopPropagation();
                setScmView((value) => value === "tree" ? "flat" : "tree");
              } }, scmView === "tree" ? h(ListIcon, { size: 14 }) : h(TreeIcon, { size: 14 })),
              h("button", { type: "button", className: "drw-mini-btn", title: t("git.graph"), onClick: (event) => {
                event.stopPropagation();
                openGraph();
              } }, h(BranchIcon, { size: 14 }))
            ) : null
          ),
          sections[section.id] ? h("div", { className: "drw-left-body" }, section.body()) : null,
          sections[section.id] && expandedSections.at(-1)?.id !== section.id ? h("div", {
            className: "drw-section-resizer",
            onPointerDown: (event) => startSectionResize(section.id, event)
          }) : null
        ))
      ),
      h("div", {
        className: "drw-hresizer",
        onPointerDown: startLeftResize
      }),
      h(
        "div",
        { className: "drw-editor-column" },
        active === void 0 ? h(ShortcutsHelp, { t }) : h(
          Fragment,
          null,
          h(EditorTabs, {
            tabs,
            root,
            activePath,
            dragTab,
            dropTab,
            tabStripRef,
            markdownPreview,
            onActivate: (entry) => {
              setActivePath(entry.path);
              setReveal({ line: void 0, column: void 0, nonce: 0 });
            },
            onClose: close3,
            onMoveTab: moveTab,
            onDragTab: setDragTab,
            onDropTab: setDropTab,
            onTogglePreview: isMarkdown(active?.path) ? () => setMarkdownPreview((value) => !value) : void 0,
            t
          }),
          h(Breadcrumb, { path: active?.kind === "graph" ? t("git.graph") : active?.path ?? treeRoot, root, file: active, onOpenFile: (target) => void openFile(target), t }),
          error ? h("div", { className: "drw-edit-error" }, error) : null,
          busy ? h("div", { className: "drw-edit-busy" }, "\u2026") : null,
          active.kind === "graph" ? h(GitGraphPanel, { sessionId, sessions, t, useTabInfo, openDiff }) : active.kind !== "text" ? h(FilePreview, { path: active.path, kind: active.kind, size: active.size, t }) : markdownPreview && isMarkdown(active.path) ? h(MarkdownPreview, { text: active.text }) : h(MonacoEditor, {
            key: active.path,
            path: active.path,
            value: active.text,
            readOnly: false,
            onChange: (value) => updateTab(active.path, { text: value, dirty: true }),
            onSave: () => void save(active),
            revealLine: reveal.line,
            revealColumn: reveal.column,
            revealNonce: reveal.nonce,
            initialScrollTop: scrolls.current.get(active.path)?.top ?? active.scrollTop ?? 0,
            initialScrollLeft: scrolls.current.get(active.path)?.left ?? active.scrollLeft ?? 0,
            onScroll: (top, left) => {
              scrolls.current.set(active.path, { top, left });
              schedulePersist();
            }
          })
        )
      )
    )
  );
}

// src/client/features/git/GitDiffPanel.jsx
var import_react22 = require("react");

// src/client/features/files/MonacoDiffEditor.jsx
var import_react21 = require("react");
function MonacoDiffEditor({ path, original, modified }) {
  const host = (0, import_react21.useRef)(null);
  const editor = (0, import_react21.useRef)(null);
  const [error, setError] = (0, import_react21.useState)("");
  const [ready, setReady] = (0, import_react21.useState)(false);
  const revealFirstChange = () => {
    const diff = editor.current;
    if (diff === null || diff === void 0) return;
    const changes = diff.getLineChanges?.() ?? [];
    if (changes.length === 0) return;
    const first = changes[0];
    diff.getModifiedEditor?.().revealLineInCenter(first.modifiedStartLineNumber);
    diff.getOriginalEditor?.().revealLineInCenter(first.originalStartLineNumber);
  };
  (0, import_react21.useEffect)(() => {
    let disposed = false;
    let diff;
    loadMonaco().then((monaco) => {
      if (disposed || host.current === null) return;
      const theme = ensureRemoteTheme(monaco);
      monaco.editor.setTheme(theme);
      diff = monaco.editor.createDiffEditor(host.current, {
        theme,
        automaticLayout: true,
        readOnly: true,
        minimap: { enabled: false },
        fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace",
        fontSize: 12,
        lineHeight: 19,
        scrollBeyondLastLine: false,
        renderOverviewRuler: false,
        originalEditable: false,
        renderLineHighlight: "all",
        lineNumbersMinChars: 6,
        lineDecorationsWidth: 22,
        renderIndicators: true,
        glyphMargin: false
      });
      editor.current = diff;
      const language = languageOf(path);
      diff.setModel({
        original: monaco.editor.createModel(original, language),
        modified: monaco.editor.createModel(modified, language)
      });
      diff.onDidUpdateDiff?.(() => revealFirstChange());
      setReady(true);
      requestAnimationFrame(revealFirstChange);
    }).catch((cause) => {
      if (!disposed) setError(cause instanceof Error ? cause.message : String(cause));
    });
    return () => {
      disposed = true;
      const models = editor.current?.getModel();
      editor.current?.dispose();
      models?.original?.dispose();
      models?.modified?.dispose();
      editor.current = null;
    };
  }, []);
  (0, import_react21.useEffect)(() => {
    const diff = editor.current;
    const monaco = globalThis.monaco;
    if (diff === null || monaco === void 0) return;
    const previous = diff.getModel();
    const language = languageOf(path);
    const next = {
      original: monaco.editor.createModel(original, language),
      modified: monaco.editor.createModel(modified, language)
    };
    diff.setModel(next);
    previous?.original?.dispose();
    previous?.modified?.dispose();
    requestAnimationFrame(revealFirstChange);
  }, [path, original, modified]);
  return h(
    "div",
    { className: "drw-diff-wrap" },
    error !== "" ? h("div", { className: "drw-edit-error" }, error) : null,
    h("div", { ref: host, className: "drw-diff-host", "data-diff-ready": ready ? "true" : "false" }),
    ready ? null : h("div", { className: "drw-monaco-loading" }, "Loading diff\u2026")
  );
}

// src/client/features/git/GitDiffPanel.jsx
function GitDiffPanel({ sessionId, sessions, t, useTabInfo }) {
  const tab = (() => {
    try {
      return useTabInfo?.()?.tab;
    } catch {
      return void 0;
    }
  })();
  const params = tab?.navigation?.params ?? {};
  const root = typeof params.path === "string" ? params.path : void 0;
  const file = typeof params.file === "string" ? params.file : "";
  const hash = typeof params.hash === "string" ? params.hash : "";
  const [diff, setDiff] = (0, import_react22.useState)(null);
  const [error, setError] = (0, import_react22.useState)("");
  const [loading, setLoading] = (0, import_react22.useState)(true);
  const mode = params.mode === "working" ? "working" : "commit";
  (0, import_react22.useEffect)(() => {
    if (root === void 0 || file === "" || mode === "commit" && hash === "") {
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    setError("");
    const request3 = mode === "working" ? rpc("git.diffWorking", { path: root, file, staged: params.staged === true }) : rpc("git.diff", { path: root, hash, file });
    request3.then((value) => {
      if (active) setDiff(value);
    }).catch((cause) => {
      if (active) setError(cause instanceof Error ? cause.message : String(cause));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [root, file, hash, mode, params.staged]);
  if (root === void 0) return h("div", { className: "drw-edit-empty" }, t("edit.noWorkspace"));
  return h(
    "div",
    { className: "drw-diff-panel" },
    h(
      "div",
      { className: "drw-diff-header" },
      h("span", { className: "drw-diff-file", title: file }, file),
      h("span", { className: "drw-diff-hash" }, hash.slice(0, 7)),
      h("span", { className: "drw-diff-label" }, t("git.diff"))
    ),
    error ? h("div", { className: "drw-edit-error" }, error) : null,
    loading ? h("div", { className: "drw-search-empty" }, t("edit.loadingDiff")) : diff?.binary ? h("div", { className: "drw-preview-binary" }, h("div", { className: "drw-preview-title" }, t("edit.binaryDiff"))) : h(MonacoDiffEditor, { path: file, original: diff?.oldText ?? "", modified: diff?.newText ?? "" })
  );
}

// src/client/features/files/FileOpenRouter.jsx
var import_react23 = require("react");
function FileOpenTitle({ useTabInfo, sessions, t }) {
  const tab = (() => {
    try {
      return useTabInfo?.()?.tab;
    } catch {
      return void 0;
    }
  })();
  const address = tab?.navigation?.address;
  const params = tab?.navigation?.params;
  const sessionId = tab?.sessionId;
  (0, import_react23.useEffect)(() => {
    if (tab === void 0) return;
    const decoded = parseFileAddress(address);
    const target = resolveFileAddress(sessions, decoded, void 0);
    queueFileOpen({ address, params, sessionId });
    try {
      tab.actions.openTab("files", target === void 0 ? void 0 : { params: { openPath: target } });
    } catch {
    }
    const timer = setTimeout(() => {
      try {
        tab.actions.close();
      } catch {
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [address, sessionId, params?.openPath]);
  return h("span", { className: "drw-edit-tab-title" }, tab?.title ?? t("edit.title"));
}
function FileOpenRouter() {
  return h("div", { className: "drw-edit-empty" }, "\u2026");
}

// src/client/features/files/FilesTitle.jsx
function FilesTitle({ useTabInfo, sessions, sessionId, t, floatTab, dockTab }) {
  const info = (() => {
    try {
      return useTabInfo?.();
    } catch {
      return void 0;
    }
  })();
  const tab = info?.tab;
  const panel = info?.panel;
  const floating = panel?.isFloating === true;
  const root = workspacePath(sessions, sessionId);
  const leftCollapsed = useLeftCollapsed(root);
  const toggle = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (tab === void 0) return;
    if (floating) {
      if (panel?.id !== void 0) dockTab?.(panel.id);
      return;
    }
    floatTab?.(tab.id, readFloatRect(root));
  };
  return h(
    "span",
    { className: "drw-files-title", "data-drw-files-title": "true" },
    h("span", { className: "drw-files-title-label" }, tab?.title ?? t("edit.files")),
    h("button", {
      type: "button",
      className: `drw-files-title-collapse${leftCollapsed ? " is-active" : ""}`,
      title: leftCollapsed ? t("edit.showLeft") : t("edit.hideLeft"),
      "aria-label": leftCollapsed ? t("edit.showLeft") : t("edit.hideLeft"),
      "aria-pressed": leftCollapsed,
      onPointerDown: (event) => event.stopPropagation(),
      onClick: (event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleLeftCollapsed(root);
      }
    }, h(PanelLeftIcon, { size: 12 })),
    h("button", {
      type: "button",
      className: "drw-files-title-float",
      title: floating ? t("edit.dock") : t("edit.float"),
      "aria-label": floating ? t("edit.dock") : t("edit.float"),
      onPointerDown: (event) => event.stopPropagation(),
      onClick: toggle
    }, h(FloatIcon, { size: 12 }))
  );
}

// src/client/features/git/NativeBranchControl.jsx
var import_react24 = require("react");
function remoteSlug(url) {
  return String(url ?? "").replace(/^git@[^:]+:/u, "").replace(/^https?:\/\/[^/]+\//u, "").replace(/\.git$/u, "");
}
function NativeBranchControl({ sessionId, sessions, t, variant = "composer" }) {
  const path = workspacePath(sessions, sessionId);
  const { info, reload } = useGitInfo(path);
  const [open, setOpen] = (0, import_react24.useState)(false);
  const [busy, setBusy] = (0, import_react24.useState)(false);
  const [fallbackAllowed, setFallbackAllowed] = (0, import_react24.useState)(variant === "composer");
  const [worktree, setWorktree] = (0, import_react24.useState)(false);
  const [query, setQuery] = (0, import_react24.useState)("");
  const [remotes, setRemotes] = (0, import_react24.useState)([]);
  const rootRef = (0, import_react24.useRef)(null);
  const branches = info?.branches ?? [];
  const remoteList = Array.isArray(info?.remotes) && info.remotes.length > 0 ? info.remotes : remotes;
  const knownRemoteNames = [...new Set(remoteList.map((remote) => remote.name))].filter((name) => typeof name === "string" && name !== "");
  const remoteNames = (knownRemoteNames.length > 0 ? knownRemoteNames : ["origin"]).sort((a, b) => b.length - a.length);
  const remoteNameOf = (branch) => {
    if (typeof branch.remote === "string" && branch.remote !== "") return branch.remote;
    const match = remoteNames.find((name) => branch.name.startsWith(`${name}/`));
    if (match !== void 0) return match;
    return branch.kind === "remote" ? branch.name.split("/")[0] : void 0;
  };
  const isRemoteBranch = (branch) => remoteNameOf(branch) !== void 0;
  const visibleBranches = branches.filter((branch) => !isRemoteBranch(branch) || !branch.name.endsWith("/HEAD"));
  (0, import_react24.useEffect)(() => {
    const html = document.documentElement;
    html.dataset.drwBranchControl = "true";
    const sync = () => {
      const checkbox = [...document.querySelectorAll('input[type="checkbox"]')].find((input) => /New worktree|新建工作树/i.test(input.closest("label")?.innerText ?? input.parentElement?.innerText ?? ""));
      const checked = checkbox?.checked === true;
      setWorktree(checked);
      html.dataset.drwWorktree = checked ? "true" : "false";
    };
    const native = document.querySelector('button[aria-label^="Current branch:"]');
    if (native instanceof HTMLElement) native.title = "";
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["checked"] });
    document.addEventListener("change", sync, true);
    return () => {
      observer.disconnect();
      document.removeEventListener("change", sync, true);
      delete html.dataset.drwBranchControl;
      delete html.dataset.drwWorktree;
    };
  }, []);
  (0, import_react24.useEffect)(() => {
    if (!open) return void 0;
    const close3 = (event) => {
      if (rootRef.current !== null && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const escape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", close3);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close3);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  (0, import_react24.useEffect)(() => {
    if (!open || path === void 0) return;
    rpc("git.remotes", { path }).then(setRemotes).catch(() => setRemotes([]));
    void reload();
  }, [open, path, reload]);
  (0, import_react24.useEffect)(() => {
    if (worktree) setOpen(false);
  }, [worktree]);
  (0, import_react24.useEffect)(() => {
    if (variant === "composer") return void 0;
    const check = () => {
      const primary = [...document.querySelectorAll(".drw-official-branch-clone:not(.drw-official-branch-header):not(.drw-official-branch-dock)")].find((element) => element.offsetParent !== null && getComputedStyle(element).display !== "none");
      setFallbackAllowed(primary === void 0);
    };
    check();
    const timer = setInterval(check, 400);
    return () => clearInterval(timer);
  }, [variant]);
  if (variant !== "composer" && !fallbackAllowed) return null;
  if (path === void 0 || info?.repo !== true || worktree) return null;
  const alertError = async (cause) => {
    await alertDialog({
      title: t("common.error"),
      description: cause instanceof Error ? cause.message : String(cause),
      closeLabel: t("common.close")
    });
  };
  const act = async (operation, branch) => {
    setBusy(true);
    try {
      if (operation === "switch") await rpc("git.switch", { path, branch });
      else if (operation === "merge") await rpc("git.merge", { path, branch });
      else await rpc("git.rebase", { path, branch });
      setOpen(false);
      await reload();
      window.dispatchEvent(new CustomEvent("dsh-remote-git-changed"));
    } catch (cause) {
      await alertError(cause);
    } finally {
      setBusy(false);
    }
  };
  const filtered = visibleBranches.filter((branch) => query === "" || branch.name.toLowerCase().includes(query.toLowerCase()));
  const localBranches = filtered.filter((branch) => !isRemoteBranch(branch));
  const remoteGroups = /* @__PURE__ */ new Map();
  for (const remote of remoteList) remoteGroups.set(remote.name, { remote, branches: [] });
  for (const branch of filtered) {
    const name = remoteNameOf(branch);
    if (name === void 0) continue;
    if (!remoteGroups.has(name)) remoteGroups.set(name, { remote: { name, url: "" }, branches: [] });
    remoteGroups.get(name).branches.push(branch);
  }
  const visibleRemoteGroups = [...remoteGroups.values()].filter((group) => group.branches.length > 0 || query === "");
  const currentRemoteRef = branches.find((branch) => branch.current)?.upstream ?? "";
  const createBranch = async (name) => {
    if (name === null || name.trim() === "") return;
    setBusy(true);
    try {
      await rpc("git.createBranch", { path, name: name.trim(), checkout: true });
      setOpen(false);
      setQuery("");
      await reload();
      window.dispatchEvent(new CustomEvent("dsh-remote-git-changed"));
    } catch (cause) {
      await alertError(cause);
    } finally {
      setBusy(false);
    }
  };
  const promptCreateBranch = async () => {
    const name = await promptDialog({
      title: t("scm.newBranch"),
      label: t("scm.newBranchPrompt"),
      confirmLabel: t("common.create"),
      cancelLabel: t("common.cancel")
    });
    if (name !== null) await createBranch(name);
  };
  const createAuto = () => {
    const stamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[-:T]/gu, "").slice(0, 12);
    void createBranch(`branch-${stamp}`);
  };
  const fetchRemote = async () => {
    setBusy(true);
    try {
      await rpc("git.fetch", { path });
      await reload();
      setRemotes(await rpc("git.remotes", { path }).catch(() => remotes));
    } catch (cause) {
      await alertError(cause);
    } finally {
      setBusy(false);
    }
  };
  const row = (branch, remoteView = false) => h(
    "div",
    { key: branch.name, className: `drw-branch-menu-row${branch.current ? " is-current" : ""}` },
    h("span", { className: "drw-branch-row-icon", "aria-hidden": "true" }, h(
      "svg",
      { width: 14, height: 14, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.3 },
      h("circle", { cx: 4.5, cy: 3.5, r: 1.5 }),
      h("circle", { cx: 4.5, cy: 12.5, r: 1.5 }),
      h("circle", { cx: 11.5, cy: 6, r: 1.5 }),
      h("path", { d: "M4.5 5v6M4.5 7.3c0-1.6 1.3-2.8 3-2.8h2.3" })
    )),
    h("button", { type: "button", className: "drw-branch-menu-branch", disabled: busy, onClick: () => void act("switch", branch.name) }, branch.name),
    branch.current ? h("span", { className: "drw-branch-current-badge" }, t("scm.current")) : null,
    branch.current ? h("span", { className: "drw-branch-check is-current" }, h(CheckIcon, { size: 13 })) : null,
    !branch.current && !remoteView ? h(
      "span",
      { className: "drw-branch-row-actions" },
      h("button", { type: "button", className: "drw-branch-menu-action", title: t("scm.rebase"), disabled: busy, onClick: () => {
        void confirmDialog({ title: t("scm.rebase"), description: t("scm.rebaseConfirm", { branch: branch.name }), confirmLabel: t("scm.rebase"), cancelLabel: t("common.cancel") }).then((ok) => {
          if (ok) void act("rebase", branch.name);
        });
      } }, "\u293A"),
      h("button", { type: "button", className: "drw-branch-menu-action", title: t("scm.merge"), disabled: busy, onClick: () => {
        void confirmDialog({ title: t("scm.merge"), description: t("scm.mergeConfirm", { branch: branch.name }), confirmLabel: t("scm.merge"), cancelLabel: t("common.cancel") }).then((ok) => {
          if (ok) void act("merge", branch.name);
        });
      } }, "\u21C9")
    ) : null,
    remoteView && !branch.current && branch.name === currentRemoteRef ? h("span", { className: "drw-branch-check" }, h(CheckIcon, { size: 13 })) : null
  );
  return h(
    "div",
    { ref: rootRef, className: `drw-official-branch-clone${variant === "header" ? " drw-official-branch-header" : variant === "dock" ? " drw-official-branch-dock" : ""}` },
    h(
      "button",
      {
        type: "button",
        className: "drw-official-branch-button",
        onClick: () => setOpen((value) => !value),
        disabled: busy,
        title: ""
      },
      h(
        "svg",
        { className: "drw-official-branch-icon", width: 14, height: 14, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.35, strokeLinecap: "round", "aria-hidden": "true" },
        h("circle", { cx: 4.5, cy: 3.5, r: 1.6 }),
        h("circle", { cx: 4.5, cy: 12.5, r: 1.6 }),
        h("circle", { cx: 11.5, cy: 6, r: 1.6 }),
        h("path", { d: "M4.5 5.1v5.8M4.5 7.3c0-1.7 1.3-2.9 3.1-2.9h2.3" })
      ),
      h("span", { className: "drw-official-branch-name" }, info?.branch ?? "\u2014"),
      h("span", { className: "drw-official-branch-chevron" }, "\u25BE")
    ),
    open ? h(
      "div",
      { className: "drw-official-branch-menu" },
      h(
        "div",
        { className: "drw-branch-search" },
        h("svg", { width: 15, height: 15, viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.4, "aria-hidden": "true" }, h("circle", { cx: 7, cy: 7, r: 4.2 }), h("path", { d: "m10.2 10.2 3 3" })),
        h("input", { autoFocus: true, value: query, placeholder: t("scm.searchBranches"), onChange: (event) => setQuery(event.target.value) })
      ),
      localBranches.length > 0 ? h(
        "div",
        { className: "drw-branch-section is-local" },
        localBranches.map((branch) => row(branch, false))
      ) : null,
      visibleRemoteGroups.map((group) => h(
        "div",
        { key: `remote:${group.remote.name}`, className: "drw-branch-section" },
        h(
          "div",
          { className: "drw-branch-section-title" },
          h("span", null, `${t("scm.remote")} \xB7 ${group.remote.name}`),
          group.remote.url ? h("span", { className: "drw-branch-remote-slug" }, remoteSlug(group.remote.url)) : null
        ),
        group.branches.length > 0 ? group.branches.map((branch) => row(branch, true)) : h("button", { type: "button", className: "drw-branch-fetch", disabled: busy, onClick: () => void fetchRemote() }, t("scm.fetchRemoteBranches"))
      )),
      filtered.length === 0 ? h("div", { className: "drw-crumb-empty" }, t("search.noResults")) : null,
      h(
        "div",
        { className: "drw-branch-new" },
        h("button", { type: "button", className: "drw-branch-new-main", onClick: () => void promptCreateBranch() }, h(PlusIcon, { size: 12 }), t("scm.newBranch")),
        h("button", { type: "button", className: "drw-branch-new-auto", onClick: createAuto }, t("scm.autoName"))
      )
    ) : null
  );
}

// src/client/features/workspace/WorkspaceMoveHost.jsx
var import_react26 = require("react");

// src/client/features/settings/WorkspaceMoveDialog.jsx
var import_react25 = require("react");
var import_dsh_client_ui_primitives4 = require("@deepseek-ai/dsh-client-ui-primitives");

// src/client/features/workspace/move-pending.js
var sequence2 = 0;
var pending3 = /* @__PURE__ */ new Map();
var normalize = (path) => String(path ?? "").trim().replace(/\/+$/u, "");
function beginMove(targetPath) {
  const id = ++sequence2;
  pending3.set(id, normalize(targetPath));
  return id;
}
function endMove(id) {
  pending3.delete(id);
}
function pendingMoveTargets() {
  return [...new Set(pending3.values())];
}
function installMoveStartGuard(uiWorkspace, workspaces, t) {
  if (uiWorkspace === void 0 || typeof uiWorkspace.startSession !== "function") return () => {
  };
  const original = uiWorkspace.startSession;
  const guarded2 = function(workspaceId, options) {
    const targets = pendingMoveTargets();
    if (targets.length > 0) {
      const items = workspaces?.list?.getSnapshot?.().items ?? [];
      const selected = workspaceId === void 0 ? void 0 : items.find((entry) => entry.workspaceId === workspaceId);
      if (workspaceId === void 0 || targets.includes(normalize(selected?.path))) {
        void alertDialog({
          title: t("settings.move.pendingTitle"),
          description: t("settings.move.pendingSession"),
          closeLabel: t("common.close")
        });
        return;
      }
    }
    return original.call(uiWorkspace, workspaceId, options);
  };
  try {
    uiWorkspace.startSession = guarded2;
  } catch {
    return () => {
    };
  }
  return () => {
    if (uiWorkspace.startSession === guarded2) uiWorkspace.startSession = original;
  };
}

// src/client/features/settings/WorkspaceMoveDialog.jsx
function joinRemote(root, name) {
  const base = String(root ?? "").trim().replace(/\/+$/u, "");
  const segment = String(name ?? "").trim().replace(/^\/+|\/+$/gu, "");
  return base === "" || segment === "" ? "" : `${base}/${segment}`;
}
function WorkspaceMoveDialog({ open, initialWorkspaceId, descriptors, onClose, onDone, t }) {
  const [options, setOptions] = (0, import_react25.useState)([]);
  const [sourceId, setSourceId] = (0, import_react25.useState)(initialWorkspaceId ?? "");
  const [targetPath, setTargetPath] = (0, import_react25.useState)("");
  const [connectionId, setConnectionId] = (0, import_react25.useState)(descriptors.connections?.[0]?.id ?? "");
  const [docker, setDocker] = (0, import_react25.useState)(false);
  const [image, setImage] = (0, import_react25.useState)(descriptors.images?.[0]?.image ?? "python:3.14-bookworm");
  const [copyMode, setCopyMode] = (0, import_react25.useState)(false);
  const [copySessions, setCopySessions] = (0, import_react25.useState)(true);
  const [busy, setBusy] = (0, import_react25.useState)(false);
  const [error, setError] = (0, import_react25.useState)("");
  const [loading, setLoading] = (0, import_react25.useState)(false);
  const source = options.find((option) => option.workspaceId === sourceId);
  const mode = source?.remote === true ? "to-local" : "to-remote";
  const connections = descriptors.connections ?? [];
  const connection = (0, import_react25.useMemo)(() => connections.find((entry) => entry.id === connectionId), [connections, connectionId]);
  const rootPath = String(connection?.rootPath ?? "").replace(/\/+$/u, "");
  const target = targetPath.trim();
  const defaultProject = String(source?.title ?? "workspace").replace(/[\\/]+/gu, "-").trim() || "workspace";
  const defaultTarget = mode === "to-remote" && rootPath !== "" ? joinRemote(rootPath, defaultProject) : "";
  const hintTarget = mode === "to-remote" ? defaultTarget || "/home/user/project" : "/home/user/project";
  const resolvedTarget = target !== "" ? target : mode === "to-remote" ? defaultTarget : "";
  (0, import_react25.useEffect)(() => {
    if (!open) return void 0;
    let active = true;
    setLoading(true);
    setError("");
    rpc("workspace.options").then((value) => {
      if (!active) return;
      setOptions(value);
      const preferred = initialWorkspaceId && value.some((entry) => entry.workspaceId === initialWorkspaceId) ? initialWorkspaceId : value[0]?.workspaceId ?? "";
      setSourceId(preferred);
    }).catch((cause) => {
      if (active) setError(cause instanceof Error ? cause.message : String(cause));
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [open, initialWorkspaceId]);
  (0, import_react25.useEffect)(() => {
    if (!open) return;
    setTargetPath("");
    setCopyMode(false);
    setCopySessions(true);
    setDocker(false);
    setError("");
  }, [open, sourceId]);
  (0, import_react25.useEffect)(() => {
    if (!open || connections.length === 0) return;
    if (!connections.some((entry) => entry.id === connectionId)) setConnectionId(connections[0].id);
  }, [open, connections, connectionId]);
  if (!open) return null;
  const targetInsideRoot = mode !== "to-remote" || rootPath !== "" && resolvedTarget !== rootPath && resolvedTarget.startsWith(`${rootPath}/`);
  const canSubmit = source !== void 0 && resolvedTarget.startsWith("/") && targetInsideRoot && (mode !== "to-remote" || connectionId !== "") && !busy;
  const submit = async () => {
    if (!canSubmit) {
      setError(mode === "to-remote" && rootPath === "" ? t("settings.move.rootMissing") : mode === "to-remote" && !targetInsideRoot ? t("settings.move.pathOutsideRoot", { root: rootPath }) : resolvedTarget.startsWith("/") ? t("settings.convert.connectionRequired") : t("settings.convert.targetRequired"));
      return;
    }
    setBusy(true);
    setError("");
    const token = beginMove(resolvedTarget);
    const operation = rpc("workspace.convert", {
      sourceWorkspaceId: source.workspaceId,
      mode,
      targetPath: resolvedTarget,
      connectionId: mode === "to-remote" ? connectionId : void 0,
      docker: mode === "to-remote" && docker ? { enabled: true, image, installTools: true } : void 0,
      copySessions,
      deleteSource: !copyMode,
      deleteSourceFiles: !copyMode,
      deleteSourceSessions: !copyMode
    });
    onClose();
    try {
      const result = await operation;
      invalidateDescriptors();
      onDone(result);
    } catch (cause) {
      await alertDialog({
        title: t("settings.move.failedTitle"),
        description: cause instanceof Error ? cause.message : String(cause),
        closeLabel: t("common.close")
      });
    } finally {
      endMove(token);
    }
  };
  const footer = h(
    Fragment,
    null,
    h(import_dsh_client_ui_primitives4.Button, { variant: "outline", onClick: onClose, disabled: busy }, t("common.cancel")),
    h(
      import_dsh_client_ui_primitives4.Button,
      { variant: "primary", onClick: () => void submit(), disabled: !canSubmit },
      busy ? h(Spinner) : null,
      mode === "to-local" ? t("settings.move.runLocal") : t("settings.move.runRemote")
    )
  );
  const connectionField = h(
    Field,
    { label: t("settings.convert.connection") },
    h(
      Select,
      {
        value: connectionId,
        disabled: busy,
        onChange: (event) => setConnectionId(event.target.value)
      },
      h("option", { value: "" }, t("settings.convert.chooseConnection")),
      connections.map((entry) => h("option", { key: entry.id, value: entry.id }, `${entry.name} \xB7 ${entry.user}@${entry.host}`))
    )
  );
  return h(
    Modal2,
    {
      open,
      width: "md",
      title: t("settings.move.title"),
      description: t("settings.move.description"),
      closeLabel: t("common.close"),
      onClose: busy ? () => {
      } : onClose,
      footer
    },
    loading ? h("div", { className: "drw-note" }, h(Spinner, { label: t("common.loading") })) : null,
    h(
      Field,
      { label: t("settings.convert.source") },
      h(
        Select,
        { value: sourceId, disabled: busy, onChange: (event) => setSourceId(event.target.value) },
        h("option", { value: "" }, t("settings.convert.chooseSource")),
        options.map((option) => h(
          "option",
          { key: option.workspaceId, value: option.workspaceId },
          `${option.title} \xB7 ${option.remote ? t("settings.move.remote") : t("settings.move.local")} \xB7 ${option.path}`
        ))
      )
    ),
    source ? h("div", { className: "drw-note" }, `${source.path}${source.sessionCount > 0 ? ` \xB7 ${t("settings.move.sessionCount", { count: source.sessionCount })}` : ""}`) : null,
    mode === "to-remote" ? h(
      Fragment,
      null,
      connectionField,
      h("div", { className: "drw-note" }, rootPath ? t("settings.move.rootHint", { root: rootPath }) : t("settings.move.rootMissing")),
      h(
        Field,
        { label: t("settings.convert.remotePath"), hint: t("settings.move.pathHint") },
        h(import_dsh_client_ui_primitives4.Input, {
          value: targetPath,
          placeholder: hintTarget,
          disabled: busy,
          onKeyDown: (event) => {
            if (event.key !== "Tab" || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
            if (targetPath.trim() !== "" || hintTarget === "") return;
            event.preventDefault();
            setTargetPath(hintTarget);
          },
          onChange: (event) => setTargetPath(event.target.value)
        })
      )
    ) : h(
      Field,
      { label: t("settings.convert.localPath"), hint: t("settings.move.pathHint") },
      h(import_dsh_client_ui_primitives4.Input, {
        value: targetPath,
        placeholder: hintTarget,
        disabled: busy,
        onKeyDown: (event) => {
          if (event.key !== "Tab" || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
          if (targetPath.trim() !== "" || hintTarget === "") return;
          event.preventDefault();
          setTargetPath(hintTarget);
        },
        onChange: (event) => setTargetPath(event.target.value)
      })
    ),
    mode === "to-local" ? h(Callout, { tone: "info", title: t("settings.convert.filesOnlyTitle") }, t("settings.convert.filesOnly")) : null,
    mode === "to-remote" ? h(
      Fragment,
      null,
      h(import_dsh_client_ui_primitives4.Checkbox, { checked: docker, disabled: busy, label: t("settings.convert.docker"), onChange: setDocker }),
      docker ? h(Field, { label: t("settings.convert.image") }, h(import_dsh_client_ui_primitives4.Input, { value: image, disabled: busy, onChange: (event) => setImage(event.target.value) })) : null
    ) : null,
    h(import_dsh_client_ui_primitives4.Checkbox, { checked: copyMode, disabled: busy, label: t("settings.move.copy"), onChange: setCopyMode }),
    h("div", { className: "drw-note" }, copyMode ? t("settings.move.copyHint") : t("settings.move.moveHint")),
    h(import_dsh_client_ui_primitives4.Checkbox, {
      checked: copySessions,
      disabled: busy,
      label: copyMode ? t("settings.convert.copySessions") : t("settings.move.moveSessions"),
      onChange: setCopySessions
    }),
    error ? h(Callout, { tone: "error" }, error) : null
  );
}

// src/client/features/workspace/WorkspaceMoveHost.jsx
var request;
var listeners2 = /* @__PURE__ */ new Set();
function emit() {
  for (const listener2 of listeners2) listener2();
}
function subscribe2(listener2) {
  listeners2.add(listener2);
  return () => {
    listeners2.delete(listener2);
  };
}
function openWorkspaceMove(workspaceId) {
  request = { workspaceId };
  emit();
}
function close() {
  request = void 0;
  emit();
}
function WorkspaceMoveHost({ t }) {
  const current = (0, import_react26.useSyncExternalStore)(subscribe2, () => request, () => void 0);
  const descriptors = useDescriptors();
  if (current === void 0) return null;
  return h(WorkspaceMoveDialog, {
    open: true,
    initialWorkspaceId: current.workspaceId,
    descriptors,
    onClose: close,
    onDone: close,
    t
  });
}

// src/client/features/files/context-menus.js
var parentOf = (path) => path.slice(0, Math.max(0, path.lastIndexOf("/"))) || "/";
async function guarded(t, action) {
  try {
    await action();
  } catch (cause) {
    await alertDialog({
      title: t("common.error"),
      description: cause instanceof Error ? cause.message : String(cause),
      closeLabel: t("common.close")
    });
  }
}
function refreshTree(directory) {
  window.dispatchEvent(new CustomEvent("dsh-remote-explorer-action", { detail: { action: "refresh", directory } }));
}
function tabCommand(detail) {
  window.dispatchEvent(new CustomEvent("dsh-remote-tab-menu", { detail }));
}
function refreshScm() {
  window.dispatchEvent(new CustomEvent("dsh-remote-scm-refresh"));
}
function entryName(t, title, initialValue = "") {
  return promptDialog({
    title,
    label: t("menu.file.name"),
    initialValue,
    confirmLabel: t("common.create"),
    cancelLabel: t("common.cancel")
  });
}
function validName(name) {
  return typeof name === "string" && name.trim() !== "" && name !== "." && name !== ".." && !name.includes("/") && !name.includes("\0");
}
function relativePath(root, path) {
  const base = String(root ?? "").replace(/\/+$/u, "");
  return path.startsWith(`${base}/`) ? path.slice(base.length + 1) : path;
}
function registerTree(ctx, t) {
  ctx.effect(() => ctx.contextMenus.register({
    id: "remote-files.tree",
    target: "remote-files.tree",
    order: 100,
    resolve: (target) => {
      const directory = target.type === "directory" ? target.path : parentOf(target.path);
      const isDirectory = target.type === "directory";
      return [
        {
          id: "new-file",
          label: t("menu.file.newFile"),
          run: () => guarded(t, async () => {
            const name = await entryName(t, t("menu.file.newFile"));
            if (!validName(name)) return;
            await rpc("workspace.entry.create", { path: `${directory.replace(/\/+$/u, "")}/${name.trim()}`, type: "file" });
            refreshTree(directory);
          })
        },
        {
          id: "new-folder",
          label: t("menu.file.newFolder"),
          run: () => guarded(t, async () => {
            const name = await entryName(t, t("menu.file.newFolder"));
            if (!validName(name)) return;
            await rpc("workspace.entry.create", { path: `${directory.replace(/\/+$/u, "")}/${name.trim()}`, type: "directory" });
            refreshTree(directory);
          })
        },
        {
          id: "rename",
          label: t("menu.file.rename"),
          separatorBefore: true,
          run: () => guarded(t, async () => {
            const name = await promptDialog({
              title: t("menu.file.rename"),
              label: t("menu.file.name"),
              initialValue: target.path.split("/").at(-1) ?? "",
              confirmLabel: t("menu.file.rename"),
              cancelLabel: t("common.cancel")
            });
            if (!validName(name)) return;
            const renamed = await rpc("workspace.entry.rename", { path: target.path, name: name.trim() });
            refreshTree(parentOf(target.path));
            window.dispatchEvent(new CustomEvent("dsh-remote-file-renamed", { detail: { ...renamed, isDirectory } }));
          })
        },
        {
          id: "duplicate",
          label: t("menu.file.duplicate"),
          run: () => guarded(t, async () => {
            await rpc("workspace.entry.duplicate", { path: target.path });
            refreshTree(parentOf(target.path));
          })
        },
        {
          id: "delete",
          label: t("menu.file.delete"),
          danger: true,
          separatorBefore: true,
          run: () => guarded(t, async () => {
            const confirmed = await confirmDialog({
              title: isDirectory ? t("menu.file.deleteFolderTitle") : t("menu.file.deleteFileTitle"),
              description: t("menu.file.deleteConfirm", { name: target.path.split("/").at(-1) ?? target.path }),
              confirmLabel: t("common.delete"),
              cancelLabel: t("common.cancel")
            });
            if (!confirmed) return;
            await rpc("workspace.entry.remove", { path: target.path });
            refreshTree(parentOf(target.path));
            window.dispatchEvent(new CustomEvent("dsh-remote-file-deleted", { detail: { path: target.path, isDirectory } }));
          })
        },
        {
          id: "copy-path",
          label: t("menu.file.copyPath"),
          separatorBefore: true,
          run: () => guarded(t, () => copyText(target.path))
        },
        {
          id: "copy-relative",
          label: t("menu.file.copyRelative"),
          run: () => guarded(t, () => copyText(relativePath(target.root, target.path)))
        },
        {
          id: "refresh",
          label: t("menu.file.refresh"),
          separatorBefore: true,
          run: () => refreshTree(directory)
        },
        {
          id: "collapse",
          label: t("menu.file.collapse"),
          run: () => window.dispatchEvent(new CustomEvent("dsh-remote-explorer-action", { detail: { action: "collapse" } }))
        }
      ];
    }
  }), "remote-files: tree context menu");
}
function registerTabs(ctx, t) {
  ctx.effect(() => ctx.contextMenus.register({
    id: "remote-files.tabs",
    target: "remote-files.tabs",
    order: 100,
    resolve: (target) => {
      const paths = Array.isArray(target.paths) ? target.paths : [];
      const index = paths.indexOf(target.path);
      const right = index >= 0 ? paths.slice(index + 1) : [];
      const left = index > 0 ? paths.slice(0, index) : [];
      const others = paths.filter((path) => path !== target.path);
      const actions = [
        { id: "close", label: t("menu.tab.close"), run: () => tabCommand({ action: "close", path: target.path }) },
        { id: "close-others", label: t("menu.tab.closeOthers"), run: () => tabCommand({ action: "close-paths", paths: others }) },
        { id: "close-right", label: t("menu.tab.closeRight"), disabled: right.length === 0, run: () => tabCommand({ action: "close-paths", paths: right }) },
        { id: "close-left", label: t("menu.tab.closeLeft"), disabled: left.length === 0, run: () => tabCommand({ action: "close-paths", paths: left }) },
        { id: "close-saved", label: t("menu.tab.closeSaved"), separatorBefore: true, run: () => tabCommand({ action: "close-saved" }) },
        { id: "close-all", label: t("menu.tab.closeAll"), run: () => tabCommand({ action: "close-paths", paths }) }
      ];
      actions.push(
        { id: "save", label: t("common.save"), separatorBefore: true, run: () => tabCommand({ action: "save", path: target.path }) },
        { id: "copy-path", label: t("menu.file.copyPath"), run: () => guarded(t, () => copyText(target.path)) },
        { id: "copy-relative", label: t("menu.file.copyRelative"), run: () => guarded(t, () => copyText(relativePath(target.root, target.path))) }
      );
      return actions;
    }
  }), "remote-files: tab context menu");
}
function registerScm(ctx, t) {
  ctx.effect(() => ctx.contextMenus.register({
    id: "remote-files.scm",
    target: "remote-files.scm",
    order: 100,
    resolve: (target) => {
      const paths = Array.isArray(target.paths) && target.paths.length > 0 ? target.paths : [target.path];
      const actions = [];
      if (target.type === "file") {
        actions.push({
          id: "open-diff",
          label: t("menu.scm.openDiff"),
          run: () => window.dispatchEvent(new CustomEvent("dsh-remote-scm-open", { detail: { path: target.path, staged: target.staged } }))
        });
      }
      actions.push(
        target.staged ? { id: "unstage", label: t("menu.scm.unstage"), run: () => guarded(t, async () => {
          await rpc("git.unstage", { path: target.root, files: paths });
          refreshScm();
        }) } : { id: "stage", label: t("menu.scm.stage"), run: () => guarded(t, async () => {
          await rpc("git.stage", { path: target.root, files: paths });
          refreshScm();
        }) },
        {
          id: "restore",
          label: target.type === "directory" ? t("menu.scm.restoreFolder") : t("menu.scm.restoreFile"),
          danger: true,
          separatorBefore: true,
          run: () => guarded(t, async () => {
            const confirmed = await confirmDialog({
              title: t("menu.scm.restoreTitle"),
              description: t("menu.scm.restoreConfirm", { count: paths.length }),
              confirmLabel: t("menu.scm.restore"),
              cancelLabel: t("common.cancel")
            });
            if (!confirmed) return;
            await rpc("git.restore", { path: target.root, files: paths });
            refreshScm();
            window.dispatchEvent(new CustomEvent("dsh-remote-git-changed"));
          })
        },
        { id: "copy-path", label: t("menu.file.copyPath"), separatorBefore: true, run: () => guarded(t, () => copyText(`${target.root.replace(/\/+$/u, "")}/${target.path}`)) },
        { id: "copy-relative", label: t("menu.file.copyRelative"), run: () => guarded(t, () => copyText(target.path)) },
        { id: "refresh", label: t("menu.file.refresh"), run: refreshScm }
      );
      return actions;
    }
  }), "remote-files: source-control context menu");
}
function registerFilesContextMenus(ctx, t) {
  registerTree(ctx, t);
  registerTabs(ctx, t);
  registerScm(ctx, t);
}

// src/client/features/workspace/WorkspaceDeleteHost.jsx
var import_react27 = require("react");
var request2;
var listeners3 = /* @__PURE__ */ new Set();
var emit2 = () => {
  for (const listener2 of listeners3) listener2();
};
var subscribe3 = (listener2) => {
  listeners3.add(listener2);
  return () => {
    listeners3.delete(listener2);
  };
};
function openWorkspaceDelete(workspaceId) {
  request2 = { workspaceId };
  emit2();
}
function close2() {
  request2 = void 0;
  emit2();
}
function installWorkspaceDeleteIntercept(contextMenus, t, open) {
  const handler = (event) => {
    const target = contextMenus.active?.getSnapshot?.();
    if (target?.kind !== "workspace") return;
    const custom = [...document.querySelectorAll('[data-context-menu] button[role="menuitem"]')].some((button2) => button2.textContent?.trim() === t("settings.delete.menuAction"));
    if (!custom) return;
    const button = event.target instanceof Element ? event.target.closest('button[role="menuitem"]') : null;
    if (button === null) return;
    const text = button.textContent?.trim();
    const label = t("settings.delete.menuLabel");
    if (text !== label) return;
    event.preventDefault();
    event.stopPropagation();
    contextMenus.close?.();
    open(target.value.workspaceId);
  };
  document.addEventListener("click", handler, true);
  return () => document.removeEventListener("click", handler, true);
}
function installWorkspaceDeleteRowHider(t) {
  const label = t("settings.delete.menuLabel");
  let queued = false;
  const scan = () => {
    queued = false;
    const menu = document.querySelector("[data-context-menu]");
    if (menu === null) return;
    const custom = t("settings.delete.menuAction");
    if (![...menu.querySelectorAll('button[role="menuitem"]')].some((button) => button.textContent?.trim() === custom)) return;
    for (const button of menu.querySelectorAll('button[role="menuitem"]')) {
      if (button.textContent?.trim() !== label) continue;
      let row = button;
      while (row.parentElement !== null && row.parentElement.getAttribute("role") !== "presentation") {
        row = row.parentElement;
      }
      if (row.parentElement?.getAttribute("role") === "presentation") row.style.display = "none";
      else button.style.display = "none";
    }
  };
  const schedule = () => {
    if (queued) return;
    queued = true;
    queueMicrotask(scan);
  };
  const observer = new MutationObserver(schedule);
  observer.observe(document.body, { childList: true, subtree: true });
  schedule();
  return () => observer.disconnect();
}
function WorkspaceDeleteHost({ t, workspaces, sessions }) {
  const current = (0, import_react27.useSyncExternalStore)(subscribe3, () => request2, () => void 0);
  const snapshot = (0, import_react27.useSyncExternalStore)(
    (listener2) => workspaces.list.subscribe(listener2),
    () => workspaces.list.getSnapshot(),
    () => workspaces.list.getSnapshot()
  );
  const [options, setOptions] = (0, import_react27.useState)([]);
  const [loading, setLoading] = (0, import_react27.useState)(false);
  const [readyId, setReadyId] = (0, import_react27.useState)("");
  (0, import_react27.useEffect)(() => {
    if (current === void 0) return void 0;
    let active = true;
    const id = current.workspaceId;
    setLoading(true);
    setReadyId("");
    rpc("workspace.options").then((value) => {
      if (active) setOptions(value);
    }).catch(() => {
      if (active) setOptions([]);
    }).finally(() => {
      if (active) {
        setLoading(false);
        setReadyId(id);
      }
    });
    return () => {
      active = false;
    };
  }, [current?.workspaceId]);
  const view = snapshot.items.find((entry) => entry.workspaceId === current?.workspaceId);
  const remote = options.find((entry) => entry.workspaceId === current?.workspaceId && entry.remote === true);
  if (current === void 0) return null;
  if (readyId !== current.workspaceId) return null;
  if (view === void 0 && remote === void 0) {
    if (!loading) {
      void alertDialog({
        title: t("common.error"),
        description: t("settings.delete.unknown"),
        closeLabel: t("common.close")
      }).then(close2);
    }
    return null;
  }
  const record = {
    workspaceId: current.workspaceId,
    title: view?.title ?? remote?.title ?? current.workspaceId,
    remotePath: remote?.remotePath ?? view?.path ?? "",
    sessionCount: view?.sessionIds?.length ?? remote?.sessionCount ?? 0,
    sessionIds: view?.sessionIds ?? [],
    docker: remote?.docker ?? null,
    remote: remote !== void 0
  };
  return h(WorkspaceDeleteDialog, {
    open: true,
    record,
    t,
    onClose: close2,
    onDone: (result, options2) => {
      if (options2?.deleteSessions === true) {
        for (const sessionId of record.sessionIds) sessions?.handleSessionRemoved?.(sessionId);
      }
      close2();
    }
  });
}

// src/client/plugin.js
function createPlugin() {
  return {
    inject: ["slots", "locale", "contextMenus", "uiWorkspace", "workspaces", "sessions"],
    apply(ctx) {
      const t = installLocale(ctx);
      ctx.effect(() => installContextMenu(ctx.contextMenus), "remote-files: context menu service");
      ctx.effect(() => installWorkspaceDeleteIntercept(ctx.contextMenus, t, openWorkspaceDelete), "remote-workspaces: delete menu replacement");
      ctx.effect(() => installWorkspaceDeleteRowHider(t), "remote-workspaces: hide native delete row");
      registerFilesContextMenus(ctx, t);
      const api = {
        uiWorkspace: ctx.uiWorkspace,
        workspaces: ctx.workspaces,
        sessions: ctx.sessions
      };
      ctx.effect(() => installMoveStartGuard(ctx.uiWorkspace, ctx.workspaces, t), "remote-workspaces: block new sessions while moving");
      const getService = (name) => {
        try {
          return ctx.get?.(name);
        } catch {
          return void 0;
        }
      };
      const sidebar = getService("sidebarRight");
      const tabs = getService("sidebarRightTabs");
      const openDiff = (path, hash, file) => {
        try {
          sidebar?.openTab?.("remote-git-diff", { params: { path, hash, file } });
        } catch {
        }
      };
      const openWorkingDiff = (path, file, staged = false) => {
        try {
          sidebar?.openTab?.("remote-git-diff", { params: { path, file, mode: "working", staged } });
        } catch {
        }
      };
      const floatTab = (tabId, rect) => {
        try {
          sidebar?.float?.(tabId, rect);
        } catch {
        }
      };
      const dockTab = (paneId) => {
        try {
          sidebar?.dock?.(paneId);
        } catch {
        }
      };
      const register = (name, id, component, options = {}) => {
        const { order, ...extra } = options;
        ctx.slots.inject(name, () => ctx.slots.register({
          name,
          id,
          ...order === void 0 ? {} : { order },
          ...extra
        }, component));
      };
      ctx.effect(() => installFilesFloatFullscreen(), "remote-workspaces: files float fullscreen");
      ctx.effect(() => {
        let source;
        const down = (event) => {
          const target = event.target instanceof Element ? event.target : null;
          const title = target?.closest?.("[data-drw-files-title]");
          source = title !== null && title !== void 0 && target.closest("button") === null && title.closest("[data-dockkit-float]") === null ? { title, pointerId: event.pointerId } : void 0;
        };
        const up = (event) => {
          if (source === void 0 || event.pointerId !== source.pointerId) return;
          const current = source;
          source = void 0;
          const root = current.title.closest("[data-sidebar-right-session]");
          if (root === null) return;
          const rect = root.getBoundingClientRect();
          if (event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom) return;
          event.preventDefault();
          event.stopImmediatePropagation();
          try {
            current.title.releasePointerCapture(event.pointerId);
          } catch {
          }
          try {
            current.title.dispatchEvent(new PointerEvent("pointercancel", {
              bubbles: true,
              cancelable: true,
              pointerId: event.pointerId,
              pointerType: event.pointerType,
              clientX: event.clientX,
              clientY: event.clientY
            }));
          } catch {
          }
        };
        window.addEventListener("pointerdown", down, true);
        window.addEventListener("pointerup", up, true);
        return () => {
          window.removeEventListener("pointerdown", down, true);
          window.removeEventListener("pointerup", up, true);
        };
      }, "remote-workspaces: files float button");
      ctx.effect(() => {
        const listener2 = (event) => {
          if (!(event.ctrlKey || event.metaKey) || !event.altKey || !event.shiftKey) return;
          const key = event.key.toLowerCase();
          if (key === "e") {
            event.preventDefault();
            try {
              sidebar?.openTab?.("files");
            } catch {
            }
          }
        };
        window.addEventListener("keydown", listener2);
        return () => window.removeEventListener("keydown", listener2);
      }, "remote-workspaces: editor shortcuts");
      if (tabs !== void 0 && typeof tabs.register === "function") {
        ctx.effect(() => {
          try {
            return tabs.register({
              id: "dsh-remote-workspaces-edit",
              kind: "remote-edit",
              patterns: ["dsh-resource://file/**"],
              priority: "extension",
              canOpen: () => true,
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
        ctx.effect(() => {
          try {
            return tabs.register({
              id: "dsh-remote-workspaces-files",
              kind: "files",
              priority: "extension",
              title: () => t("edit.files"),
              guide: [{ id: "workspace", order: 10, title: () => t("edit.workspaceFiles"), description: () => t("edit.workspaceFilesGuide") }]
            });
          } catch {
            return () => {
            };
          }
        }, "remote-workspaces: workspace files tab type");
      } catch {
      }
      try {
        ctx.effect(() => {
          try {
            return tabs.register({
              id: "dsh-remote-workspaces-git-diff",
              kind: "remote-git-diff",
              priority: "extension",
              title: () => t("git.diff")
            });
          } catch {
            return () => {
            };
          }
        }, "remote-workspaces: git diff tab type");
      } catch {
      }
      try {
        ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register({
          name: "sidebar.right.pane.tab",
          key: "dsh-remote-workspaces-edit",
          locale: "remote-workspaces"
        }, (props) => h(FileOpenRouter, { ...props })));
        ctx.slots.inject("sidebar.right.pane.tab.title", () => ctx.slots.register({
          name: "sidebar.right.pane.tab.title",
          key: "dsh-remote-workspaces-edit",
          locale: "remote-workspaces"
        }, (props) => h(FileOpenTitle, { ...props, sessions: api.sessions, t })));
        ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register({
          name: "sidebar.right.pane.tab",
          key: "dsh-remote-workspaces-files",
          locale: "remote-workspaces"
        }, (props) => h(WorkspaceEditor, { ...props, sessions: api.sessions, t, floatTab, dockTab, openDiff, openWorkingDiff })));
        ctx.slots.inject("sidebar.right.pane.tab.title", () => ctx.slots.register({
          name: "sidebar.right.pane.tab.title",
          key: "dsh-remote-workspaces-files",
          locale: "remote-workspaces"
        }, (props) => h(FilesTitle, { ...props, sessions: api.sessions, t, floatTab, dockTab })));
        ctx.slots.inject("sidebar.right.pane.tab", () => ctx.slots.register({
          name: "sidebar.right.pane.tab",
          key: "dsh-remote-workspaces-git-diff",
          locale: "remote-workspaces"
        }, (props) => h(GitDiffPanel, { ...props, sessions: api.sessions, t })));
      } catch {
      }
      const dialog = (props) => h(WorkspaceDialog, { ...props, api, t });
      for (const name of [
        "conversation.hero.workspace.directoryFlow",
        "sidebar.workspaces.directoryFlow",
        "workspace.picker.directoryFlow"
      ]) {
        register(name, "dsh-remote-workspaces", dialog);
      }
      ctx.slots.inject("contextMenu.icon", function* () {
        yield ctx.slots.register({ name: "contextMenu.icon", key: "remote-workspaces.move" }, MoveWorkspaceIcon);
        yield ctx.slots.register({ name: "contextMenu.icon", key: "remote-workspaces.delete" }, TrashIcon);
      });
      ctx.effect(() => ctx.contextMenus.register({
        id: "remote-workspaces.move",
        target: "workspace",
        order: 250,
        resolve: ({ workspaceId }) => [{
          id: "move",
          label: t("settings.workspaces.moveAction"),
          icon: { key: "remote-workspaces.move" },
          run: () => openWorkspaceMove(workspaceId)
        }]
      }), "remote-workspaces: workspace move menu");
      ctx.effect(() => ctx.contextMenus.register({
        id: "remote-workspaces.delete",
        target: "workspace",
        order: 300,
        resolve: ({ workspaceId }) => [{
          id: "delete",
          label: t("settings.delete.menuAction"),
          icon: { key: "remote-workspaces.delete" },
          danger: true,
          separatorBefore: true,
          run: () => openWorkspaceDelete(workspaceId)
        }]
      }), "remote-workspaces: workspace delete menu");
      register("settings.section", "remote-workspaces", (props) => h(SettingsSection, { ...props, t }), {
        order: 120,
        label: () => t("settings.title")
      });
      register("conversation.input.left", "remote-workspaces-native-branch-control", (props) => h(NativeBranchControl, { ...props, sessions: api.sessions, t }), { order: 20 });
      register("conversation.session.header.actions", "remote-workspaces-chip", (props) => h(SessionChip, { ...props, sessions: api.sessions, t }), { order: 40 });
      register("conversation.composer.dock", "remote-workspaces-branch-dock", (props) => h(NativeBranchControl, { ...props, sessions: api.sessions, t, variant: "dock" }), { order: 30 });
      register("sidebar.session.row.trailing", "remote-workspaces-row-badge", (props) => h(RowBadge, { ...props, sessions: api.sessions, t }), { order: 40 });
      register("sidebar.workspaces.session.menu.item", "remote-workspaces-session-delete-menu", (props) => h(SessionDeleteMenuItem, { ...props, t, sessions: api.sessions }), { order: 300 });
      register("conversation.session.panel.environment.row", "remote-workspaces-environment", (props) => h(EnvironmentRow, { ...props, sessions: api.sessions, t }), { order: 10 });
      register("sidebar.right.tab.files.actions", "remote-workspaces-files-chip", (props) => h(FilesRemoteChip, { ...props, sessions: api.sessions, t }), { order: 10 });
      register("shell.overlay", "remote-workspaces-dialog-host", DialogHost, { order: -1 });
      register("shell.overlay", "remote-workspaces-move-host", (props) => h(WorkspaceMoveHost, { ...props, t }), { order: -1 });
      register("shell.overlay", "remote-workspaces-delete-host", (props) => h(WorkspaceDeleteHost, { ...props, t, workspaces: api.workspaces, sessions: api.sessions }), { order: -1 });
      register("shell.overlay", "remote-workspaces-icon-style", WorkspaceIconStyle, { order: 0 });
      register("shell.overlay", "remote-workspaces-styles", Styles, { order: 0 });
      register("shell.overlay", "remote-workspaces-hover-badge", (props) => h(WorkspaceHoverBadge, { ...props, t }), { order: 1 });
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
