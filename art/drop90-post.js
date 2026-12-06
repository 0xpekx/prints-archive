// after drop90's pieces: their runtime is window.ProtoPm (each piece knows it as def.rt), and Drop 01 gets window.Proto back
window.ProtoPm = window.Proto;
for (const d of window.ProtoPm.list) d.rt = window.ProtoPm;
window.Proto = window.__protoMain;
delete window.__protoMain;
// (a piece at a time: the pieces that load later find their runtime here)
(window.PrintsRtReal = window.PrintsRtReal || {})['drop90'] = window.ProtoPm;
