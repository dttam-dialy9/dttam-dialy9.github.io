// PHÂN QUYỀN: học sinh chỉ thấy phần giáo viên đã mở; giáo viên đăng nhập bằng mật khẩu, thấy hết và bật, tắt từng phần cho lớp.
const PHANQUYEN = [
  ['Mục 1 · Lớp bản đồ', [['m1.tinh','Tên tỉnh, thành phố'],['m1.giap','Vùng và nước tiếp giáp'],['m1.ck','Cửa khẩu sang Lào'],['m1.dao','Đảo'],['m1.nui','Dãy núi làm ranh giới'],['m1.song','Sông chính'],['m1.cang','Cảng biển'],['m1.luoi','Kinh tuyến, vĩ tuyến']]],
  ['Mục 1 · Nội dung và bài tập', [['m1.kham','Thông tin khám phá'],['m1.a','Thử thách 1: Kéo thả tên tỉnh'],['m1.b','Thử thách 2: Các phía tiếp giáp'],['m1.c','Thử thách 3: Trả lời nhanh'],['m1.v','Thử thách 4: Ý nghĩa vị trí'],['m1.gy','Gợi ý trả lời thử thách 4']]],
  ['Mục 2 · Lớp mô hình 3D', [['m2.nui','Dãy núi, đỉnh núi'],['m2.song','Sông, hồ, nước khoáng'],['m2.rung','Rừng, vườn quốc gia'],['m2.khoang','Khoáng sản'],['m2.bien','Biển, đảo, bãi tắm'],['m2.khihau','Khí hậu: hai loại gió'],['m2.kinhte','Hoạt động kinh tế'],['m2.ranh','Tỉnh, cửa khẩu, vùng tiếp giáp'],['m2.mau','Màu độ cao, loại đất'],['m2.cat','Lát cắt tây – đông']]],
  ['Mục 2 · Nội dung và bài tập', [['m2.kham','Thông tin ba khu vực'],['m2.d','Nhiệm vụ 1: Tìm vị trí'],['m2.e','Nhiệm vụ 2: Xếp hoạt động kinh tế'],['m2.f','Nhiệm vụ 3: Trắc nghiệm'],['m2.g','Nhiệm vụ 4: Câu hỏi SGK'],['m2.gy','Gợi ý trả lời nhiệm vụ 4'],['m2.h','Nhiệm vụ 5 và vận dụng']]]
];
const TENQUYEN = Object.fromEntries(PHANQUYEN.flatMap(p => p[1]));
const Quyen = (() => {
  const TU = Bai.TU, h = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const chuanlop = s => String(s || '').normalize('NFC').toLowerCase().replace(/l[ớơ]p/g, '').replace(/[.\-_\\]/g, '/').replace(/\s+/g, '').slice(0, 20);
  const gv = () => !TU || !!Bai.lay('mk', '');
  let mo = new Set(Bai.lay('quyen', [])), bang = Bai.lay('bangquyen', {}), noi = false, hen = 0;
  const co = i => gv() || mo.has(i);
  const thongbao = t => { let e = document.getElementById('baotin'); if (!e) { e = document.createElement('div'); e.id = 'baotin'; e.setAttribute('role', 'status'); document.body.append(e) } e.textContent = t; e.className = 'hien'; clearTimeout(e.t); e.t = setTimeout(() => e.className = '', 5000) };
  function apdung() { // khoá, mở các khối có data-q trên trang
    document.documentElement.classList.toggle('lagv', gv()); document.documentElement.classList.toggle('lahs', !gv());
    document.querySelectorAll('[data-q]').forEach(e => { const k = !co(e.dataset.q); e.classList.toggle('khoa', k); if (k) e.dataset.khoa = (TENQUYEN[e.dataset.q] || 'Phần này') + ': cô chưa mở' })
  }
  function nhan(ds) { const cu = mo, moi = ds.filter(i => TENQUYEN[i]); mo = new Set(moi); Bai.dat('quyen', moi); const them = moi.filter(i => !cu.has(i)), bot = [...cu].filter(i => !mo.has(i)); if (!them.length && !bot.length) return; apdung(); document.dispatchEvent(new CustomEvent('quyendoi', { detail: { them, bot } })); if (them.length) thongbao('Cô vừa mở: ' + (them.length > 3 ? them.length + ' phần mới' : them.map(i => TENQUYEN[i]).join(', '))) }
  async function hoi() { clearTimeout(hen); if (!TU || gv()) return; if (!document.hidden && Bai.lay('lop', '').trim()) try { const r = await Bai.goi({ xin: chuanlop(Bai.lay('lop', '')) }); if (r.ok && Array.isArray(r.mo)) { noi = true; if (!gv()) nhan(r.mo) } } catch {} hen = setTimeout(hoi, 12000 + Math.random() * 6000) }
  if (TU) document.addEventListener('visibilitychange', () => document.hidden || hoi());
  async function vaogv(mk) { const r = await Bai.goi({ mk, quyen: 1 }); if (!r.ok) throw new Error(r.loi || 'Không vào được'); Bai.dat('mk', mk); bang = r.q || {}; Bai.dat('bangquyen', bang) }
  function dieukhien(e) { // bảng bật, tắt cho lớp
    let dich = '*', dem = 0;
    const ds = () => new Set(bang[dich] || bang['*'] || []);
    const ve = () => { const S = ds(); e.querySelectorAll('input[data-i]').forEach(i => i.checked = S.has(i.dataset.i)); const lop = Object.keys(bang).filter(k => k !== '*').sort((a, b) => a.localeCompare(b, 'vi', { numeric: true })); if (dich !== '*' && !lop.includes(dich)) lop.push(dich);
      e.querySelector('.lopds').innerHTML = `<button data-l="*" aria-pressed="${dich === '*'}">Tất cả các lớp</button>` + lop.map(l => `<button data-l="${h(l)}" aria-pressed="${dich === l}">Lớp ${h(l)}</button>`).join('');
      e.querySelector('.dangmo').textContent = `${dich === '*' ? 'Mọi lớp' : 'Lớp ' + dich} đang được mở ${S.size}/${Object.keys(TENQUYEN).length} phần.` };
    const tt = t => e.querySelector('.ttq').textContent = t;
    async function luu(S) { const n = ++dem, a = Object.keys(TENQUYEN).filter(i => S.has(i)); if (dich === '*') bang = { '*': a }; else bang[dich] = a; ve(); tt('Đang lưu…');
      try { const r = await Bai.goi({ mk: Bai.lay('mk', ''), dat: dich, mo: a, n: Date.now() }); if (!r.ok) throw new Error(r.loi); if (n !== dem) return; bang = r.q; Bai.dat('bangquyen', bang); ve(); tt('Đã áp dụng. Máy học sinh cập nhật trong khoảng 20 giây.') } catch (x) { if (n === dem) tt('Chưa lưu được (' + (x.message || 'lỗi mạng') + '). Cô bấm lại giúp.') } }
    e.innerHTML = `<h2>Mở bài cho học sinh</h2><p>Bật phần nào, học sinh thấy phần đó. Phần chưa bật thì máy học sinh không hiện.</p><div class="doan lopds"></div><form class="themlop"><input maxlength="12" placeholder="Thêm lớp riêng, ví dụ 9/1" aria-label="Thêm lớp"><button class="phu">Thêm</button></form><p class="ket"><b class="dangmo"></b><br><span class="ttq" aria-live="polite">Bật, tắt là lưu ngay.</span></p><div class="hang"><button class="phu" data-het="1">Mở hết</button><button class="phu" data-het="0">Khoá hết</button></div>`
      + PHANQUYEN.map(([t, a], j) => `<h2>${t}</h2><div class="hang nhomq"><button class="phu" data-nhom="${j}" data-v="1">Mở cả nhóm</button><button class="phu" data-nhom="${j}" data-v="0">Khoá cả nhóm</button></div>` + a.map(([i, n]) => `<label class="cong"><span>${n}</span><input type="checkbox" role="switch" data-i="${i}"></label>`).join('')).join('')
      + `<p style="margin-top:20px"><button class="phu" data-thoat>Thoát tài khoản giáo viên</button></p>`;
    e.onchange = x => { const i = x.target.dataset.i; if (!i) return; const S = ds(); x.target.checked ? S.add(i) : S.delete(i); luu(S) };
    e.onclick = x => { const b = x.target.closest('button'); if (!b) return; if (b.dataset.l) { dich = b.dataset.l; ve() } else if (b.dataset.het) luu(new Set(b.dataset.het === '1' ? Object.keys(TENQUYEN) : [])); else if (b.dataset.nhom) { const S = ds(); for (const [i] of PHANQUYEN[+b.dataset.nhom][1]) b.dataset.v === '1' ? S.add(i) : S.delete(i); luu(S) } else if ('thoat' in b.dataset) thoatgv() };
    e.querySelector('.themlop').onsubmit = x => { x.preventDefault(); const i = x.target.querySelector('input'), l = chuanlop(i.value); if (!l) return; dich = l; i.value = ''; ve(); tt('Lớp ' + l + ' đang theo thiết lập chung. Bật, tắt một phần để đặt riêng cho lớp này.') };
    ve(); vaogv(Bai.lay('mk', '')).then(ve).catch(x => { if (/mật khẩu/.test(x.message)) { Bai.dat('mk', ''); location.reload() } else tt('Chưa kết nối được. ' + (x.message || '')) })
  }
  function thoatgv() { Bai.dat('mk', ''); Bai.dat('bangquyen', {}); Bai.xoahet(); location.reload() }
  function thanh() { // thanh tài khoản đầu trang: đang là ai, nút thoát
    const muc = document.getElementById('muc'); if (!TU || !muc) return;
    let e = document.getElementById('tk'); if (!e) { e = document.createElement('div'); e.id = 'tk'; muc.after(e) }
    const la = gv(), ten = Bai.lay('ten', '').trim(), lop = Bai.lay('lop', '').trim().replace(/^l[ớơ]p\s*/i, ''); e.className = la ? 'la-gv' : '';
    if (!la && !(Bai.lay('vao', '') && ten)) { e.hidden = true; return } e.hidden = false;
    e.innerHTML = la ? '<span><b>Giáo viên</b> · thấy toàn bộ nội dung</span><button>Thoát</button>' : `<span><b>${h(ten)}</b>${lop ? ' · Lớp ' + h(lop) : ''}</span><button>Thoát</button>`;
    let cho = 0; const b = e.querySelector('button'), c = e.querySelector('span');
    b.onclick = async () => { if (!cho) { cho = 1; const cu = c.innerHTML; c.textContent = la ? 'Thoát tài khoản giáo viên?' : 'Nộp bài rồi thoát khỏi máy?'; b.textContent = 'Đồng ý'; setTimeout(() => { if (cho === 1) { cho = 0; c.innerHTML = cu; b.textContent = 'Thoát' } }, 5000); return }
      if (cho === 2) return; if (la) return thoatgv(); cho = 2; b.disabled = true; c.textContent = 'Đang gửi bài…'; if (await Bai.guinot()) { Bai.xoahet(); location.reload() } else { thanh(); thongbao('Chưa gửi được bài cho cô. Em kiểm tra mạng rồi thử lại.') } }
  }
  function cua() { // màn hình vào bài
    if (!TU || gv() || (Bai.lay('vao', '') && Bai.lay('ten', '').trim() && Bai.lay('lop', '').trim())) return;
    const e = document.createElement('div'); e.id = 'hoiten';
    e.innerHTML = `<div class="cuaso"><div class="doan"><button data-v="hs" aria-pressed="true">Học sinh</button><button data-v="gv" aria-pressed="false">Giáo viên</button></div>
      <form id="f-hs"><h2>Em nhập tên để vào bài</h2><p>Cô mở tới đâu, em học tới đó. Bài làm tự gửi cho cô.</p><label class="o">Họ và tên<input id="ht-ten" required maxlength="80" autocomplete="off"></label><label class="o">Lớp<input id="ht-lop" required maxlength="30" autocomplete="off" placeholder="9/1"></label><button class="chinh">Vào bài</button><p class="nho">Tên, lớp và câu trả lời của em được gửi vào bảng riêng của cô.</p></form>
      <form id="f-gv" hidden><h2>Giáo viên đăng nhập</h2><p>Thấy toàn bộ nội dung và mở từng phần cho học sinh.</p><label class="o">Mật khẩu giáo viên<input id="gv-mk" type="password" required autocomplete="current-password"></label><button class="chinh">Đăng nhập</button><p class="nho" id="gv-tb" aria-live="polite">Máy này sẽ nhớ đăng nhập. Máy dùng chung thì thoát sau khi dạy.</p></form></div>`;
    document.body.append(e); const q = i => document.getElementById(i); q('ht-ten').value = Bai.lay('ten', ''); q('ht-lop').value = Bai.lay('lop', ''); q('ht-ten').focus();
    e.querySelector('.doan').onclick = x => { const v = x.target.dataset.v; if (!v) return; e.querySelectorAll('.doan button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); q('f-hs').hidden = v !== 'hs'; q('f-gv').hidden = v !== 'gv'; q(v === 'hs' ? 'ht-ten' : 'gv-mk').focus() };
    q('f-hs').onsubmit = x => { x.preventDefault(); const a = q('ht-ten').value.trim(), b = q('ht-lop').value.trim(); if (!a || !b) return; Bai.dat('ten', a); Bai.dat('lop', b); Bai.dat('vao', 'hs'); for (const [i, v] of [['hs-ten', a], ['hs-lop', b]]) if (q(i)) q(i).value = v; e.remove(); thanh(); Bai.sua(); Bai.som(); hoi() };
    q('f-gv').onsubmit = async x => { x.preventDefault(); q('gv-tb').textContent = 'Đang kiểm tra…'; try { await vaogv(q('gv-mk').value.trim()); location.reload() } catch (r) { q('gv-tb').textContent = /mật khẩu/.test(r.message) ? 'Mật khẩu chưa đúng.' : 'Chưa kết nối được, cô thử lại.' } }
  }
  return { thanh, co, gv, apdung, thongbao, dieukhien, cua, batdau() { apdung(); thanh(); cua(); hoi(); document.addEventListener('doilop', () => { thanh(); hoi() }) } }
})();
