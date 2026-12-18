export const editingDirectorOptions = {
  editingLogic: [
    {
      labelRu: 'От общего плана к крупному',
      value: 'wide_to_close',
      promptEn: 'editing logic moves from wide establishing shots to close intimate portraits',
    },
    {
      labelRu: 'От деталей к общему плану',
      value: 'details_to_wide',
      promptEn: 'editing logic moves from abstract detail shots to wider revealing shots',
    },
    {
      labelRu: 'Постепенное приближение к модели',
      value: 'progressive_push_in',
      promptEn: 'progressive visual push-in toward the model across the sequence',
    },
    {
      labelRu: 'Вращение вокруг модели',
      value: 'orbit_around_model',
      promptEn: 'sequence orbits around the model using multiple angles',
    },
    {
      labelRu: 'Fashion editorial нарезка',
      value: 'fashion_editorial_cut',
      promptEn: 'fashion editorial cut with varied framing, angles and model presence',
    },
    {
      labelRu: 'Киношная сцена с нарастанием',
      value: 'cinematic_build_up',
      promptEn: 'cinematic build-up with increasing visual tension',
    },
    {
      labelRu: 'Клип-монтаж с резкими сменами',
      value: 'music_video_cut',
      promptEn: 'music-video style cut with bold angle changes and dynamic framing',
    },
    {
      labelRu: 'Спокойный luxury-монтаж',
      value: 'slow_luxury_cut',
      promptEn: 'slow luxury editing rhythm with controlled elegant framing',
    },
  ],
  sequenceRhythm: [
    { labelRu: 'Медленный и дорогой', value: 'slow_luxury_rhythm', promptEn: 'slow luxury rhythm, calm controlled sequence' },
    { labelRu: 'Напряжённый и тёмный', value: 'dark_tension_rhythm', promptEn: 'dark tension rhythm, each frame feels more intense' },
    { labelRu: 'Динамичный fashion-клип', value: 'dynamic_fashion_clip', promptEn: 'dynamic fashion clip rhythm with fast visual energy' },
    { labelRu: 'Редакционный журнал', value: 'editorial_magazine_rhythm', promptEn: 'editorial magazine rhythm with clean visual progression' },
    { labelRu: 'Кинематографичный трейлер', value: 'cinematic_trailer_rhythm', promptEn: 'cinematic trailer rhythm with dramatic frame progression' },
  ],
  nineFrameStructure: [
    {
      labelRu: 'Классическая fashion-серия',
      value: 'classic_fashion_sequence',
      promptEn: 'classic nine-frame fashion editorial sequence',
    },
    {
      labelRu: 'Кино: общий → средний → крупный → детали',
      value: 'cinematic_wide_medium_close_detail',
      promptEn: 'cinematic sequence from wide shots to medium shots, close-ups and detail shots',
    },
    {
      labelRu: 'Lookbook 360°',
      value: 'lookbook_360_structure',
      promptEn: 'lookbook sequence showing the outfit from front, side, back and detail angles',
    },
    {
      labelRu: 'Beauty: лицо → глаза → кожа → детали',
      value: 'beauty_face_detail_structure',
      promptEn: 'beauty sequence focused on face, eyes, skin texture and detail shots',
    },
    {
      labelRu: 'Dark editorial: силуэт → лицо → ткань → герой',
      value: 'dark_editorial_structure',
      promptEn: 'dark editorial structure moving from silhouette to face, fabric details and final hero shot',
    },
  ],
  shotScalePreset: [
    { labelRu: 'Больше общих планов', value: 'mostly_wide_shots', promptEn: 'mostly wide and full-body shots' },
    {
      labelRu: 'Баланс общих, средних и крупных',
      value: 'balanced_shot_scale',
      promptEn: 'balanced mix of wide, medium and close-up shots',
    },
    { labelRu: 'Больше крупных портретов', value: 'mostly_close_ups', promptEn: 'mostly close-up portraits and intimate framing' },
    {
      labelRu: 'Больше деталей одежды',
      value: 'mostly_fashion_details',
      promptEn: 'mostly fashion detail shots focused on fabric, silhouette and garment construction',
    },
    {
      labelRu: 'Сильный runway-силуэт',
      value: 'runway_silhouette_focus',
      promptEn: 'strong runway silhouette focus with full-body and low-angle shots',
    },
  ],
  focalLengthPreset: [
    {
      labelRu: 'Широкий киношный набор: 18–35mm',
      value: 'wide_cinematic_18_35',
      promptEn: 'wide cinematic focal length range, 18mm to 35mm',
    },
    {
      labelRu: 'Fashion editorial mix: 24–85mm',
      value: 'fashion_editorial_24_85',
      promptEn: 'fashion editorial focal length mix, 24mm, 35mm, 50mm and 85mm',
    },
    { labelRu: 'Портретный набор: 50–100mm', value: 'portrait_50_100', promptEn: 'portrait focal length range, 50mm to 100mm' },
    {
      labelRu: 'Beauty close-up: 85–135mm',
      value: 'beauty_closeup_85_135',
      promptEn: 'beauty close-up focal length range, 85mm to 135mm',
    },
    {
      labelRu: 'Runway / full body: 24–50mm',
      value: 'runway_full_body_24_50',
      promptEn: 'runway full-body focal length range, 24mm to 50mm',
    },
    {
      labelRu: 'Сжатая luxury-перспектива: 85–135mm',
      value: 'compressed_luxury_85_135',
      promptEn: 'compressed luxury perspective using 85mm to 135mm focal lengths',
    },
  ],
  cameraDynamics: [
    {
      labelRu: 'Статичная режиссура',
      value: 'static_direction',
      promptEn: 'static camera direction with controlled elegant framing',
    },
    {
      labelRu: 'Плавное приближение',
      value: 'smooth_push_in_direction',
      promptEn: 'smooth push-in camera direction across the sequence',
    },
    { labelRu: 'Обход вокруг модели', value: 'orbit_direction', promptEn: 'orbiting camera direction around the model' },
    {
      labelRu: 'Рваная ручная камера',
      value: 'handheld_direction',
      promptEn: 'handheld camera direction with raw organic movement',
    },
    {
      labelRu: 'Резкие клиповые смены',
      value: 'sharp_music_video_direction',
      promptEn: 'sharp music-video style camera direction with bold changes',
    },
    {
      labelRu: 'Медленный fashion-фильм',
      value: 'slow_fashion_film_direction',
      promptEn: 'slow fashion-film camera direction with atmospheric movement',
    },
  ],
  closeUpLevel: [
    {
      labelRu: 'Держать дистанцию',
      value: 'distant_framing',
      promptEn: 'keep visual distance from the model, more full-body and environment shots',
    },
    {
      labelRu: 'Средняя близость',
      value: 'medium_closeness',
      promptEn: 'medium visual closeness, balanced portrait and body framing',
    },
    {
      labelRu: 'Близко к лицу',
      value: 'close_to_face',
      promptEn: 'close visual proximity to the face with intimate portrait framing',
    },
    {
      labelRu: 'Экстремальные детали',
      value: 'extreme_detail_closeness',
      promptEn: 'extreme close-up proximity focused on eyes, skin, lips, hands and fabric details',
    },
  ],
  finalFrameType: [
    { labelRu: 'Hero shot', value: 'hero_shot', promptEn: 'final hero shot with strong iconic fashion presence' },
    { labelRu: 'Крупный взгляд', value: 'final_eye_closeup', promptEn: 'final extreme close-up of the eyes with intense gaze' },
    {
      labelRu: 'Силуэт в полный рост',
      value: 'final_full_body_silhouette',
      promptEn: 'final full-body silhouette shot with powerful fashion shape',
    },
    {
      labelRu: 'Деталь одежды',
      value: 'final_fashion_detail',
      promptEn: 'final fashion detail shot focused on fabric and garment construction',
    },
    {
      labelRu: 'Отстранённый финал',
      value: 'final_pull_back',
      promptEn: 'final pull-back shot with emotional distance and cinematic closure',
    },
  ],
};
