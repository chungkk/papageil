# Fix: Error creating lesson

## Vấn đề
```
Error creating lesson: Error: Failed to create lesson
```

## Nguyên nhân

API endpoint `/api/lessons` yêu cầu các fields bắt buộc:
- `title`
- `displayTitle` 
- `description`
- **`level`** ❌ (thiếu)
- **`category`** ❌ (thiếu)

Nhưng trong `app/admin/lesson/new/page.tsx`, code chỉ gửi:
```javascript
const lessonData = {
  title: titel,
  displayTitle: anzeigeTitel,
  description: beschreibung,
  youtubeId: extractYoutubeId(youtubeUrl),
  audioUrl: youtubeUrl,
  thumbnailUrl: `...`,
  transcript: convertData.transcript,
  duration: '00:00:00',
  // ❌ Thiếu level và category
};
```

## Giải pháp đã áp dụng

### 1. Thêm `level` và `category` vào lessonData

```javascript
const lessonData = {
  title: titel,
  displayTitle: anzeigeTitel,
  description: beschreibung,
  youtubeId: extractYoutubeId(youtubeUrl),
  audioUrl: youtubeUrl,
  thumbnailUrl: `https://img.youtube.com/vi/${extractYoutubeId(youtubeUrl)}/maxresdefault.jpg`,
  transcript: convertData.transcript,
  duration: '00:00:00',
  level: niveau,              // ✅ Thêm level từ state
  category: 'general',        // ✅ Thêm category mặc định
};
```

### 2. Cải thiện error handling

```javascript
if (!lessonResponse.ok) {
  const errorData = await lessonResponse.json();
  console.error('API Error:', errorData);
  throw new Error(errorData.error || 'Failed to create lesson');
}
```

Giờ sẽ log chi tiết lỗi API để debug dễ hơn.

## Testing

### 1. Start dev server
```bash
npm run dev
```

### 2. Tạo lesson mới

1. Truy cập: `http://localhost:3000/admin/lesson/new`
2. Điền thông tin:
   - Titel: `Test Lesson`
   - Anzeigetitel: `Test Lesson Display`
   - Niveau: Chọn một level (mặc định B1)
   - Beschreibung: `Test description`
   - YouTube-URL: `https://youtube.com/watch?v=...`
   - SRT-Inhalt: Paste SRT content

3. Click "Lektion erstellen"

4. Kiểm tra:
   - Console không có lỗi
   - Alert "Lektion erfolgreich erstellt!"
   - Redirect về `/admin`

### 3. Verify trong database

```javascript
// Trong MongoDB
db.lessons.find().sort({createdAt: -1}).limit(1)
```

Kiểm tra lesson mới có đủ fields:
- `level`: "B1" (hoặc level đã chọn)
- `category`: "general"

## Cải tiến trong tương lai (Optional)

### Thêm category selector

```javascript
const [category, setCategory] = useState('general');

// Trong form
<select
  value={category}
  onChange={(e) => setCategory(e.target.value)}
  className="..."
>
  <option value="general">Allgemein</option>
  <option value="grammar">Grammatik</option>
  <option value="vocabulary">Wortschatz</option>
  <option value="listening">Hörverständnis</option>
  <option value="speaking">Sprechen</option>
</select>
```

Sau đó dùng `category: category` thay vì hardcode `'general'`.

---

**Status:** ✅ Fixed
**Date:** 2025-11-12
