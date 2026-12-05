// after drop08's pieces: their runtime is window.ProtoD08 (each piece knows it as def.rt), and Drop 01 gets window.Proto back
window.ProtoD08 = window.Proto;
for (const d of window.ProtoD08.list) d.rt = window.ProtoD08;
window.Proto = window.__protoMain;
delete window.__protoMain;
// (a piece at a time: the pieces that load later find their runtime here)
(window.PrintsRtReal = window.PrintsRtReal || {})['drop08'] = window.ProtoD08;
