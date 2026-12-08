# Плашки для вывода в OBS Studio

Все файлы в этой папке — готовые точки входа для **Browser Source** в OBS.
Они автоматически открывают актуальную версию плашки из корневой папки `obs_drivers` (с сохранением всех URL-параметров) — поэтому при обновлении дизайна или данных в корне ничего повторно копировать не нужно.

| Файл в `obs_plates/` | Назначение | Рекомендуемый размер в OBS | Исходник |
|---|---|---|---|
| `01_intro_zastavka.html` | Заставка / Интро с таймером, QR и бегущей строкой | `1920x1080` | `intro.html` |
| `02_quali_tablica.html` | Квалификация — полная таблица по группам (на весь экран) | `1920x1080` | `quali_obs.html` |
| `03_quali_hud.html` | Квалификация — HUD одиночного заезда | `1920x1080` | `drift_quali.html` |
| `04_battle_hud_parnyi.html` | Парный заезд — плашка LEAD vs CHASE со скоростью | `1320x110` | `drift_battle.html` |
| `05_plate_battle_bar.html` | Модульная плашка: Парный заезд (Battle Bar) | `1920x1080` | `plate_battle.html` |
| `06_plate_quali_run.html` | Модульная плашка: Одиночный заезд квалификации | `1920x1080` | `plate_quali.html` |
| `07_plate_decision_omt.html` | Модульная плашка: Вердикт судей и OMT | `1920x1080` | `plate_decision.html` |
| `08_plate_next_pair.html` | Модульная плашка: Следующий заезд (Up Next) | `1920x1080` | `plate_next.html` |
| `09_plate_tower_setka.html` | Модульная плашка: Боковая башня сетки (Sidebar Tower) | `1920x1080` | `plate_tower.html` |
| `10_plate_telemetry.html` | Модульная плашка: Телеметрия дрифта | `1920x1080` | `plate_telemetry.html` |
| `11_plate_ticker.html` | Модульная плашка: Нижняя бегущая строка (Ticker) | `1920x1080` | `plate_ticker.html` |
| `12_plate_zones.html` | Модульная плашка: Клиппинг-зоны (Zones) | `1920x1080` | `plate_zones.html` |
| `13_banner_gazderzhim_vertical.html` | Баннер ГАЗДЕРЖИМ.РФ (вертикальный с ручником) | `260x360` | `gazderzhim.html` |
| `14_banner_gazderzhim_horizontal.html` | Баннер ГАЗДЕРЖИМ.РФ (горизонтальный) | `800x160` | `gazderzhim_horizontal.html` |
| `15_omt_alert.html` | Алерт перезаезда ONE MORE TIME (авто-появление) | `1920x1080` | `omt_alert.html` |
| `16_overlay_carbon.html` | Полный оверлей Stealth Carbon | `1920x1080` | `overlay_carbon.html` |
| `17_top32_obs_mode.html` | Турнирная сетка ТОП-32 (режим OBS без лишних кнопок) | `1920x1080` | `index.html?obs=1` |
| `18_pause_timer.html` | Таймер паузы / ожидания старта (считает от `00:00` вверх) | `480x180` | автономный |
| `19_drevo_obs_live.html` | Турнирное древо ТОП-32 (чистый режим OBS Live) | `1920x1080` | `index.html?view=tree&obs=1` |
