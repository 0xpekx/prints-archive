// after drop05's pieces: their runtime is window.ProtoD05 (each piece knows it as def.rt), and Drop 01 gets window.Proto back
window.ProtoD05 = window.Proto;
for (const d of window.ProtoD05.list) d.rt = window.ProtoD05;
window.Proto = window.__protoMain;
delete window.__protoMain;
// (a piece at a time: the pieces that load later find their runtime here)
(window.PrintsRtReal = window.PrintsRtReal || {})['drop05'] = window.ProtoD05;
