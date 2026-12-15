# Tra cứu thiết bị Long Thành

Trang web tĩnh tra cứu thiết bị nhà ga hành khách Cảng hàng không quốc tế Long Thành (Đội Cơ điện lạnh, Trung tâm Khai thác ga). Không cần build, không cần máy chủ riêng.

| Hệ thống | Nội dung |
|---|---|
| BHS | Băng tải ICS, tủ điện, thiết bị điện, thư viện bản vẽ, tài liệu O&M |
| Thang | 186 thang, biên bản kiểm định, bản vẽ |
| ASE | Bản đồ 42 vị trí VDGS, mô hình 3D, S/N, giá treo, toạ độ |
| HVAC | Đang triển khai |

## Cấu trúc

```
index.html        trang chính
css/ js/          giao diện và mã
  js/pack.js      đọc ảnh bản vẽ từ các file gói
  js/ase.js       nạp trang ASE
data/             dữ liệu JSON (thiết bị, tủ điện, vị trí, O&M...)
maps/             ảnh bản vẽ, đã gom thành pack_01.bin ... pack_11.bin
thang/            ảnh và mặt bằng thang
docs/om, docs/kiemdinh   PDF sổ tay O&M và biên bản kiểm định
ase/vdgs.html     bản đồ VDGS và mô hình 3D (một file, dùng three.js từ CDN)
tools/pack_maps.py       gom ảnh bản vẽ mới vào gói
.github/workflows        tự động đăng lên GitHub Pages
```

Trang phải mở qua địa chỉ web (http/https), không mở trực tiếp file `index.html`.
Chạy thử trên máy: `python3 -m http.server 8000` rồi vào http://localhost:8000.

## Đưa lên GitHub

```bash
cd bhs-web
git init -b main
git add .
git commit -m "BHS web v27"
git remote add origin https://github.com/<tài-khoản>/bhs-web.git
git push -u origin main
```

Toàn bộ khoảng 400 MB, mỗi file dưới 25 MB nên không cần Git LFS. Nếu đẩy một lần bị ngắt, chia nhỏ:

```bash
git add index.html css js data assets ase tools .github README.md CHANGELOG.md .gitignore .gitattributes .nojekyll
git commit -m "Mã nguồn và dữ liệu" && git push -u origin main
git add maps thang && git commit -m "Ảnh bản vẽ" && git push
git add docs && git commit -m "Tài liệu O&M và kiểm định" && git push
```

Nên dùng **kho riêng tư (private)**: trong `docs/` có sổ tay O&M của nhà thầu và dữ liệu nội bộ.

## Triển khai

- **Cloudflare Pages** (khuyên dùng với kho riêng tư): kết nối kho GitHub, bỏ trống lệnh build, thư mục đầu ra là `/`. Mỗi file phải dưới 25 MiB.
- **GitHub Pages**: Settings → Pages → Source: GitHub Actions. Workflow `pages.yml` tự đăng mỗi lần push vào `main`. Kho riêng tư cần gói GitHub trả phí mới dùng được Pages.

## Cập nhật

- **Thêm bản vẽ mới:** dùng khung Quản trị trong trang để tải `maps.json` và ảnh, chép ảnh vào `maps/`, chép `maps.json` vào `data/`, rồi chạy `python3 tools/pack_maps.py --xoa` để gom vào gói. Giữ mỗi gói dưới 24 MB.
- **Sửa bản đồ VDGS:** file `ase/vdgs.html` là bản đóng gói sẵn (ảnh bản vẽ nhúng trong file). Cần sửa thì chỉnh trực tiếp hoặc đưa file mới thay vào.
- **PDF O&M:** chép vào `docs/om/`, giữ tên file theo `data/om.json`.
