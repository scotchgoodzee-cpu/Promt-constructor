import React, { createRoot, useMemo, useState } from './runtime.js';
import {
  Aperture,
  CheckCircle,
  ChevronDown,
  Clapperboard,
  Copy,
  Film,
  ImagePlus,
  Languages,
  Mic,
  Palette,
  RefreshCw,
  Shuffle,
  Sparkles,
  Tags,
  Trash2,
  Wand2,
} from './runtime.js';
import {
  baseNegativeTokens,
  cameraProfileOptions,
  cameraOptions,
  atmosphereOptions,
  colorPaletteOptions,
  formatOptions,
  lensOptions,
  lightingOptions,
  moodOptions,
  presets,
  randomPools,
  sceneStateOptions,
  shotTypeOptions,
  styleOptions,
  tagGroups,
  viewerRoleOptions,
} from './promptData.js';
import { modelCastingOptions } from './data/modelCastingOptions.js';
import { editingDirectorOptions } from './data/editingDirectorOptions.js';

const h = React.createElement;

let activeVoiceRecognition = null;

const initialForm = {
  theme: 'ночной мегаполис после дождя',
  character: 'женщина в черном архитектурном пальто',
  style: styleOptions[0],
  camera: cameraOptions[0],
  shotType: shotTypeOptions[0],
  lighting: lightingOptions[0],
  cameraProfile: cameraProfileOptions[0],
  colorPalette: colorPaletteOptions[0],
  sceneState: sceneStateOptions[0],
  viewerRole: viewerRoleOptions[0],
  lens: lensOptions[0],
  atmosphere: atmosphereOptions[0],
  mood: moodOptions[0],
  format: formatOptions[0],
  referenceNote: '',
  referencePromptFullEn: '',
  referenceLayers: {},
  referenceAnalysisRu: {},
  referenceNegativeAdditions: '',
  referenceAutoInserted: false,
  referenceInsertMode: 'base_reference_layer',
  tags: ['wet skin highlights', 'teal green shadows', 'atmospheric haze', 'gothic floral texture'],
};

const appStorageKey = 'neurovideo-prompt-studio:v2';
const allowedPromptTags = new Set(tagGroups.flatMap((group) => group.tags));

const initialReferenceInsertSettings = {
  autoInsertAfterAnalysis: true,
  insertMode: 'base_reference_layer',
};

const referenceInsertModes = [
  {
    labelRu: 'Референс как базовый слой',
    value: 'base_reference_layer',
    promptEn: 'use reference transcription as the base visual layer',
  },
];

const modelCastingFieldLabels = {
  modelType: 'Тип модели',
  fashionLevel: 'Уровень fashion',
  ethnoVisualDirection: 'Визуальный тип',
  skinTone: 'Оттенок кожи',
  faceShape: 'Форма лица',
  boneStructure: 'Костная структура',
  eyesGaze: 'Взгляд',
  hairType: 'Волосы',
  expression: 'Выражение лица',
  bodyType: 'Тип тела',
  posture: 'Поза / пластика',
  castingEnergy: 'Энергия кастинга',
  modelFaceIntensity: 'Интенсивность модельности',
};

const initialModelCasting = Object.keys(modelCastingOptions).reduce(
  (result, field) => ({
    ...result,
    [field]: '',
  }),
  {},
);

const modelCastingNegativeTokens = [
  'generic AI face',
  'random pretty face',
  'beauty influencer face',
  'Instagram face',
  'overfilled lips',
  'plastic skin',
  'airbrushed skin',
  'waxy skin',
  'doll face',
  'commercial smile',
  'stock photo model',
  'fake symmetrical face',
  'dead eyes',
  'distorted face',
  'uncanny valley',
  'celebrity likeness',
  'copied real person face',
];

const referenceIdentityNegativeTokens = [
  'copied real person face',
  'celebrity likeness',
  'exact identity copy',
];

const referenceModelOverrideNegativeTokens = [
  'copied real person face',
  'celebrity likeness',
  'exact identity copy',
  'generic AI face',
  'beauty influencer face',
  'plastic skin',
  'airbrushed skin',
  'waxy skin',
  'overfilled lips',
  'dead eyes',
  'distorted face',
  'inconsistent model identity',
  'mismatched skin tone',
  'wrong hair color',
  'low-detail fabric',
  'flat lighting',
];

const editingDirectorFieldLabels = {
  editingLogic: 'Монтажная логика',
  sequenceRhythm: 'Ритм серии',
  nineFrameStructure: 'Структура 9 кадров',
  shotScalePreset: 'Основной тип планов',
  focalLengthPreset: 'Фокусные расстояния',
  cameraDynamics: 'Динамика камеры',
  closeUpLevel: 'Уровень крупности',
  finalFrameType: 'Финальный кадр',
};

const initialEditingDirector = {
  enabled: false,
  editingLogic: '',
  sequenceRhythm: '',
  nineFrameStructure: '',
  shotScalePreset: '',
  focalLengthPreset: '',
  cameraDynamics: '',
  closeUpLevel: '',
  finalFrameType: '',
};

const focalLengthLogic = {
  lens_18mm: {
    label: '18mm',
    useFor: 'extreme wide, environment, distortion, aggressive perspective',
    bestFor: ['wide_shot', 'low_angle', 'dynamic_frame'],
  },
  lens_24mm: {
    label: '24mm',
    useFor: 'wide fashion frame, full body, strong environment',
    bestFor: ['wide_shot', 'full_body_shot', 'runway_silhouette_focus'],
  },
  lens_35mm: {
    label: '35mm',
    useFor: 'cinematic fashion frame, natural environment and model balance',
    bestFor: ['full_body_shot', 'medium_shot', 'street_cast_natural_stance'],
  },
  lens_50mm: {
    label: '50mm',
    useFor: 'natural perspective, medium portraits, clean fashion frame',
    bestFor: ['medium_shot', 'waist_shot', 'three_quarter_view'],
  },
  lens_70mm: {
    label: '70mm',
    useFor: 'compressed portrait, elegant fashion perspective',
    bestFor: ['waist_shot', 'profile_view', 'soft_elegant_pose'],
  },
  lens_85mm: {
    label: '85mm',
    useFor: 'classic fashion portrait, face, beauty, shallow depth',
    bestFor: ['close_up_portrait', 'hero_shot', 'focus_on_eyes'],
  },
  lens_100mm: {
    label: '100mm',
    useFor: 'beauty close-up, fabric detail, eyes, hands',
    bestFor: ['extreme_close_up', 'fashion_detail_shot', 'hands_accessory_detail'],
  },
  lens_135mm: {
    label: '135mm',
    useFor: 'compressed luxury perspective, dramatic portrait isolation',
    bestFor: ['close_up_portrait', 'luxury_frame', 'cinematic_bokeh'],
  },
};

const shotTypePromptLabels = {
  wide_shot: { ru: 'общий план', en: 'wide establishing shot' },
  full_body_shot: { ru: 'полный рост', en: 'full-body fashion shot' },
  medium_shot: { ru: 'средний план', en: 'medium shot' },
  waist_shot: { ru: 'поясной план', en: 'waist shot' },
  close_up_portrait: { ru: 'крупный портрет', en: 'close-up fashion portrait' },
  extreme_close_up: { ru: 'экстремально крупный план', en: 'extreme close-up' },
  fashion_detail_shot: { ru: 'деталь одежды', en: 'fashion detail shot' },
  hands_accessory_detail: { ru: 'деталь рук', en: 'hands and accessory detail shot' },
  hero_shot: { ru: 'hero shot', en: 'hero shot' },
  final_silhouette: { ru: 'финальный силуэт', en: 'final full-body silhouette' },
  model_enters_frame: { ru: 'модель входит в кадр', en: 'model entering frame shot' },
  movement_frame: { ru: 'кадр в движении', en: 'movement frame' },
};

const cameraAnglePromptLabels = {
  eye_level: { ru: 'уровень глаз', en: 'eye-level angle' },
  low_angle: { ru: 'нижний ракурс', en: 'low angle' },
  high_angle: { ru: 'верхний ракурс', en: 'high angle' },
  three_quarter_view: { ru: 'три четверти', en: 'three-quarter view' },
  side_view: { ru: 'вид сбоку', en: 'side view' },
  profile_view: { ru: 'профиль', en: 'profile view' },
  diagonal_angle: { ru: 'диагональный ракурс', en: 'diagonal angle' },
  back_view: { ru: 'вид со спины', en: 'back view' },
  front_view: { ru: 'фронтальный ракурс', en: 'front view' },
  opposite_side: { ru: 'противоположная сторона', en: 'opposite side angle' },
  dutch_angle: { ru: 'голландский угол', en: 'Dutch angle' },
  top_down: { ru: 'вид сверху', en: 'top-down angle' },
};

const lockedStyleFields = [
  'style',
  'camera',
  'shotType',
  'lighting',
  'cameraProfile',
  'colorPalette',
  'sceneState',
  'viewerRole',
  'lens',
  'atmosphere',
  'mood',
  'format',
  'referenceNote',
  'referencePromptFullEn',
  'referenceLayers',
  'referenceAnalysisRu',
  'referenceNegativeAdditions',
  'referenceAutoInserted',
  'referenceInsertMode',
  'tags',
];

function hasStorage() {
  return typeof window !== 'undefined' && Boolean(window.localStorage);
}

function ensureOption(value, options, fallback) {
  return options.includes(value) ? value : fallback;
}

function ensureModelCastingValue(field, value) {
  const options = modelCastingOptions[field] || [];

  return options.some((option) => option.value === value) ? value : '';
}

function normalizeModelCasting(candidate = {}) {
  return Object.keys(modelCastingOptions).reduce(
    (result, field) => ({
      ...result,
      [field]: ensureModelCastingValue(field, candidate?.[field]),
    }),
    {},
  );
}

function getModelCastingOption(field, value) {
  return (modelCastingOptions[field] || []).find((option) => option.value === value) || null;
}

function buildModelCastingPrompt(modelCasting) {
  return Object.keys(modelCastingOptions)
    .map((field) => getModelCastingOption(field, modelCasting?.[field])?.promptEn)
    .filter(Boolean)
    .join(', ');
}

function buildModelCastingOverridePrompt(modelCasting) {
  const selectedParts = Object.keys(modelCastingOptions)
    .map((field) => getModelCastingOption(field, modelCasting?.[field])?.promptEn)
    .filter(Boolean);

  if (!selectedParts.length) {
    return '';
  }

  return [
    'override the model appearance from the reference image with the following model casting DNA',
    ...selectedParts,
    'keep the reference lighting, wardrobe, pose, camera angle, color palette, atmosphere and material textures',
    'do not copy the exact real person from the reference image, use the selected model casting direction instead',
  ].join(', ');
}

function buildModelCastingSelectedLabels(modelCasting) {
  return Object.keys(modelCastingOptions)
    .map((field) => getModelCastingOption(field, modelCasting?.[field])?.labelRu)
    .filter(Boolean);
}

function ensureEditingDirectorValue(field, value) {
  const options = editingDirectorOptions[field] || [];

  return options.some((option) => option.value === value) ? value : '';
}

function normalizeEditingDirector(candidate = {}) {
  const merged = { ...initialEditingDirector, ...(candidate || {}) };

  return Object.keys(editingDirectorFieldLabels).reduce(
    (result, field) => ({
      ...result,
      [field]: ensureEditingDirectorValue(field, merged[field]),
    }),
    { enabled: Boolean(merged.enabled) },
  );
}

function getEditingDirectorOption(field, value) {
  return (editingDirectorOptions[field] || []).find((option) => option.value === value) || null;
}

function buildEditingDirectorPrompt(editingDirector) {
  const normalized = normalizeEditingDirector(editingDirector);

  if (!normalized.enabled) {
    return '';
  }

  return Object.keys(editingDirectorFieldLabels)
    .map((field) => getEditingDirectorOption(field, normalized[field])?.promptEn)
    .filter(Boolean)
    .join(', ');
}

function buildEditingDirectorSelectedLabels(editingDirector) {
  const normalized = normalizeEditingDirector(editingDirector);

  return Object.keys(editingDirectorFieldLabels)
    .map((field) => getEditingDirectorOption(field, normalized[field])?.labelRu)
    .filter(Boolean);
}

function createDirectorFrame(titleRu, shotType, cameraAngle, lens, titleEn) {
  return {
    titleRu,
    titleEn: titleEn || titleRu.replace(/^Кадр\s+\d+\s+—\s+/u, ''),
    shotType,
    cameraAngle,
    lens,
  };
}

const directorSequences = {
  wide_to_close: [
    createDirectorFrame('Кадр 1 — общий план', 'wide_shot', 'eye_level', 'lens_24mm', 'wide establishing shot'),
    createDirectorFrame('Кадр 2 — полный рост', 'full_body_shot', 'low_angle', 'lens_35mm', 'full-body shot'),
    createDirectorFrame('Кадр 3 — средний план', 'medium_shot', 'three_quarter_view', 'lens_50mm', 'medium shot'),
    createDirectorFrame('Кадр 4 — поясной план', 'waist_shot', 'side_view', 'lens_50mm', 'waist shot'),
    createDirectorFrame('Кадр 5 — профиль', 'waist_shot', 'profile_view', 'lens_70mm', 'profile waist shot'),
    createDirectorFrame('Кадр 6 — крупный портрет', 'close_up_portrait', 'eye_level', 'lens_85mm', 'close-up portrait'),
    createDirectorFrame('Кадр 7 — экстремально крупный план', 'extreme_close_up', 'eye_level', 'lens_100mm', 'extreme close-up'),
    createDirectorFrame('Кадр 8 — деталь одежды', 'fashion_detail_shot', 'diagonal_angle', 'lens_100mm', 'fashion detail shot'),
    createDirectorFrame('Кадр 9 — hero shot', 'hero_shot', 'low_angle', 'lens_85mm', 'hero shot'),
  ],
  details_to_wide: [
    createDirectorFrame('Кадр 1 — деталь ткани', 'fashion_detail_shot', 'diagonal_angle', 'lens_100mm', 'fabric detail'),
    createDirectorFrame('Кадр 2 — деталь рук', 'hands_accessory_detail', 'high_angle', 'lens_85mm', 'hands detail'),
    createDirectorFrame('Кадр 3 — крупный взгляд', 'extreme_close_up', 'eye_level', 'lens_100mm', 'eye close-up'),
    createDirectorFrame('Кадр 4 — крупный портрет', 'close_up_portrait', 'eye_level', 'lens_85mm', 'close-up portrait'),
    createDirectorFrame('Кадр 5 — поясной план', 'waist_shot', 'three_quarter_view', 'lens_70mm', 'waist shot'),
    createDirectorFrame('Кадр 6 — средний план', 'medium_shot', 'side_view', 'lens_50mm', 'medium shot'),
    createDirectorFrame('Кадр 7 — полный рост', 'full_body_shot', 'low_angle', 'lens_35mm', 'full-body shot'),
    createDirectorFrame('Кадр 8 — общий план', 'wide_shot', 'eye_level', 'lens_24mm', 'wide shot'),
    createDirectorFrame('Кадр 9 — финальный силуэт', 'final_silhouette', 'back_view', 'lens_35mm', 'final silhouette'),
  ],
  progressive_push_in: [
    createDirectorFrame('Кадр 1 — дальний общий план', 'wide_shot', 'eye_level', 'lens_24mm', 'distant establishing shot'),
    createDirectorFrame('Кадр 2 — полный рост', 'full_body_shot', 'front_view', 'lens_35mm', 'full-body frontal shot'),
    createDirectorFrame('Кадр 3 — три четверти', 'medium_shot', 'three_quarter_view', 'lens_50mm', 'three-quarter medium shot'),
    createDirectorFrame('Кадр 4 — средний план', 'medium_shot', 'eye_level', 'lens_50mm', 'medium push-in shot'),
    createDirectorFrame('Кадр 5 — поясной план', 'waist_shot', 'diagonal_angle', 'lens_70mm', 'waist push-in shot'),
    createDirectorFrame('Кадр 6 — крупный портрет', 'close_up_portrait', 'eye_level', 'lens_85mm', 'close portrait'),
    createDirectorFrame('Кадр 7 — взгляд', 'extreme_close_up', 'eye_level', 'lens_100mm', 'eye close-up'),
    createDirectorFrame('Кадр 8 — деталь фактуры', 'fashion_detail_shot', 'diagonal_angle', 'lens_100mm', 'texture detail'),
    createDirectorFrame('Кадр 9 — финальный hero shot', 'hero_shot', 'low_angle', 'lens_85mm', 'final hero shot'),
  ],
  orbit_around_model: [
    createDirectorFrame('Кадр 1 — фронтальный ракурс', 'full_body_shot', 'front_view', 'lens_35mm', 'front full-body angle'),
    createDirectorFrame('Кадр 2 — три четверти', 'medium_shot', 'three_quarter_view', 'lens_50mm', 'three-quarter angle'),
    createDirectorFrame('Кадр 3 — вид сбоку', 'waist_shot', 'side_view', 'lens_50mm', 'side angle'),
    createDirectorFrame('Кадр 4 — профиль', 'waist_shot', 'profile_view', 'lens_70mm', 'profile angle'),
    createDirectorFrame('Кадр 5 — вид со спины', 'full_body_shot', 'back_view', 'lens_35mm', 'back angle'),
    createDirectorFrame('Кадр 6 — противоположная сторона', 'medium_shot', 'opposite_side', 'lens_50mm', 'opposite side angle'),
    createDirectorFrame('Кадр 7 — нижний ракурс', 'full_body_shot', 'low_angle', 'lens_35mm', 'low-angle fashion frame'),
    createDirectorFrame('Кадр 8 — крупный портрет', 'close_up_portrait', 'eye_level', 'lens_85mm', 'close portrait'),
    createDirectorFrame('Кадр 9 — hero shot', 'hero_shot', 'low_angle', 'lens_85mm', 'hero shot'),
  ],
  fashion_editorial_cut: [
    createDirectorFrame('Кадр 1 — editorial establishing', 'wide_shot', 'eye_level', 'lens_24mm', 'editorial establishing shot'),
    createDirectorFrame('Кадр 2 — полный силуэт', 'full_body_shot', 'low_angle', 'lens_35mm', 'full silhouette shot'),
    createDirectorFrame('Кадр 3 — диагональный средний план', 'medium_shot', 'diagonal_angle', 'lens_50mm', 'diagonal medium shot'),
    createDirectorFrame('Кадр 4 — профиль', 'waist_shot', 'profile_view', 'lens_70mm', 'profile fashion shot'),
    createDirectorFrame('Кадр 5 — деталь ткани', 'fashion_detail_shot', 'diagonal_angle', 'lens_100mm', 'fabric detail'),
    createDirectorFrame('Кадр 6 — деталь рук', 'hands_accessory_detail', 'high_angle', 'lens_85mm', 'hands detail'),
    createDirectorFrame('Кадр 7 — крупный портрет', 'close_up_portrait', 'eye_level', 'lens_85mm', 'close portrait'),
    createDirectorFrame('Кадр 8 — движение', 'movement_frame', 'dutch_angle', 'lens_35mm', 'movement frame'),
    createDirectorFrame('Кадр 9 — hero shot', 'hero_shot', 'low_angle', 'lens_85mm', 'hero shot'),
  ],
  cinematic_build_up: [
    createDirectorFrame('Кадр 1 — establishing', 'wide_shot', 'eye_level', 'lens_24mm', 'establishing shot'),
    createDirectorFrame('Кадр 2 — модель входит в кадр', 'model_enters_frame', 'front_view', 'lens_35mm', 'model enters frame'),
    createDirectorFrame('Кадр 3 — среднее напряжение', 'medium_shot', 'three_quarter_view', 'lens_50mm', 'medium tension shot'),
    createDirectorFrame('Кадр 4 — деталь', 'fashion_detail_shot', 'diagonal_angle', 'lens_100mm', 'detail shot'),
    createDirectorFrame('Кадр 5 — лицо', 'close_up_portrait', 'eye_level', 'lens_85mm', 'face close-up'),
    createDirectorFrame('Кадр 6 — движение', 'movement_frame', 'side_view', 'lens_35mm', 'movement shot'),
    createDirectorFrame('Кадр 7 — нижний ракурс', 'full_body_shot', 'low_angle', 'lens_35mm', 'low-angle shot'),
    createDirectorFrame('Кадр 8 — крупный план', 'close_up_portrait', 'eye_level', 'lens_85mm', 'close-up tension shot'),
    createDirectorFrame('Кадр 9 — финальный hero shot', 'hero_shot', 'low_angle', 'lens_85mm', 'final hero shot'),
  ],
  music_video_cut: [
    createDirectorFrame('Кадр 1 — широкий клиповый кадр', 'wide_shot', 'low_angle', 'lens_18mm', 'wide music-video frame'),
    createDirectorFrame('Кадр 2 — резкий полный рост', 'full_body_shot', 'dutch_angle', 'lens_24mm', 'bold full-body frame'),
    createDirectorFrame('Кадр 3 — диагональный средний план', 'medium_shot', 'diagonal_angle', 'lens_35mm', 'diagonal medium frame'),
    createDirectorFrame('Кадр 4 — боковое движение', 'movement_frame', 'side_view', 'lens_35mm', 'side movement frame'),
    createDirectorFrame('Кадр 5 — деталь рук', 'hands_accessory_detail', 'high_angle', 'lens_85mm', 'hands detail'),
    createDirectorFrame('Кадр 6 — профиль', 'waist_shot', 'profile_view', 'lens_70mm', 'profile cut'),
    createDirectorFrame('Кадр 7 — экстремальный взгляд', 'extreme_close_up', 'eye_level', 'lens_100mm', 'extreme eye cut'),
    createDirectorFrame('Кадр 8 — action full body', 'full_body_shot', 'low_angle', 'lens_35mm', 'action full-body shot'),
    createDirectorFrame('Кадр 9 — hero shot', 'hero_shot', 'low_angle', 'lens_85mm', 'hero shot'),
  ],
  slow_luxury_cut: [
    createDirectorFrame('Кадр 1 — тихий общий план', 'wide_shot', 'eye_level', 'lens_24mm', 'quiet wide shot'),
    createDirectorFrame('Кадр 2 — элегантный полный рост', 'full_body_shot', 'front_view', 'lens_35mm', 'elegant full-body shot'),
    createDirectorFrame('Кадр 3 — спокойный средний план', 'medium_shot', 'three_quarter_view', 'lens_50mm', 'calm medium shot'),
    createDirectorFrame('Кадр 4 — профиль', 'waist_shot', 'profile_view', 'lens_70mm', 'profile shot'),
    createDirectorFrame('Кадр 5 — ткань', 'fashion_detail_shot', 'diagonal_angle', 'lens_100mm', 'fabric detail'),
    createDirectorFrame('Кадр 6 — руки и украшения', 'hands_accessory_detail', 'high_angle', 'lens_85mm', 'hands and jewelry detail'),
    createDirectorFrame('Кадр 7 — крупный портрет', 'close_up_portrait', 'eye_level', 'lens_85mm', 'close portrait'),
    createDirectorFrame('Кадр 8 — взгляд', 'extreme_close_up', 'eye_level', 'lens_100mm', 'eye detail'),
    createDirectorFrame('Кадр 9 — luxury hero shot', 'hero_shot', 'low_angle', 'lens_85mm', 'luxury hero shot'),
  ],
};

function chooseLensForPreset(focalLengthPreset, frame) {
  const shotType = frame.shotType;

  if (!focalLengthPreset) {
    return frame.lens;
  }

  if (focalLengthPreset === 'wide_cinematic_18_35') {
    if (shotType === 'wide_shot') return 'lens_18mm';
    if (shotType === 'full_body_shot' || shotType === 'movement_frame' || shotType === 'model_enters_frame') return 'lens_24mm';
    return 'lens_35mm';
  }

  if (focalLengthPreset === 'fashion_editorial_24_85') {
    if (shotType === 'wide_shot') return 'lens_24mm';
    if (shotType === 'full_body_shot' || shotType === 'movement_frame' || shotType === 'model_enters_frame') return 'lens_35mm';
    if (shotType === 'medium_shot' || shotType === 'waist_shot') return 'lens_50mm';
    if (shotType === 'extreme_close_up' || shotType === 'fashion_detail_shot' || shotType === 'hands_accessory_detail') return 'lens_85mm';
    return 'lens_85mm';
  }

  if (focalLengthPreset === 'portrait_50_100') {
    if (shotType === 'wide_shot' || shotType === 'full_body_shot') return 'lens_50mm';
    if (shotType === 'medium_shot' || shotType === 'waist_shot') return 'lens_70mm';
    if (shotType === 'extreme_close_up' || shotType === 'fashion_detail_shot' || shotType === 'hands_accessory_detail') return 'lens_100mm';
    return 'lens_85mm';
  }

  if (focalLengthPreset === 'beauty_closeup_85_135') {
    if (shotType === 'wide_shot' || shotType === 'full_body_shot') return 'lens_85mm';
    if (shotType === 'medium_shot' || shotType === 'waist_shot') return 'lens_85mm';
    if (shotType === 'extreme_close_up' || shotType === 'fashion_detail_shot' || shotType === 'hands_accessory_detail') return 'lens_135mm';
    return 'lens_100mm';
  }

  if (focalLengthPreset === 'runway_full_body_24_50') {
    if (shotType === 'wide_shot') return 'lens_24mm';
    if (shotType === 'full_body_shot' || shotType === 'movement_frame' || shotType === 'model_enters_frame') return 'lens_35mm';
    return 'lens_50mm';
  }

  if (focalLengthPreset === 'compressed_luxury_85_135') {
    if (shotType === 'wide_shot' || shotType === 'full_body_shot') return 'lens_85mm';
    if (shotType === 'medium_shot' || shotType === 'waist_shot') return 'lens_100mm';
    return 'lens_135mm';
  }

  return frame.lens;
}

function applyFinalFrameType(frames, finalFrameType) {
  if (!finalFrameType || !frames.length) {
    return frames;
  }

  const nextFrames = frames.map((frame) => ({ ...frame }));
  const finalFrame = { ...nextFrames[nextFrames.length - 1] };

  if (finalFrameType === 'hero_shot') {
    Object.assign(finalFrame, {
      titleRu: 'Кадр 9 — hero shot',
      titleEn: 'final hero shot',
      shotType: 'hero_shot',
      cameraAngle: 'low_angle',
      lens: finalFrame.lens || 'lens_85mm',
    });
  }

  if (finalFrameType === 'final_eye_closeup') {
    Object.assign(finalFrame, {
      titleRu: 'Кадр 9 — крупный взгляд',
      titleEn: 'final eye close-up',
      shotType: 'extreme_close_up',
      cameraAngle: 'eye_level',
      lens: 'lens_100mm',
    });
  }

  if (finalFrameType === 'final_full_body_silhouette') {
    Object.assign(finalFrame, {
      titleRu: 'Кадр 9 — силуэт в полный рост',
      titleEn: 'final full-body silhouette',
      shotType: 'final_silhouette',
      cameraAngle: 'back_view',
      lens: 'lens_35mm',
    });
  }

  if (finalFrameType === 'final_fashion_detail') {
    Object.assign(finalFrame, {
      titleRu: 'Кадр 9 — деталь одежды',
      titleEn: 'final fashion detail',
      shotType: 'fashion_detail_shot',
      cameraAngle: 'diagonal_angle',
      lens: 'lens_100mm',
    });
  }

  if (finalFrameType === 'final_pull_back') {
    Object.assign(finalFrame, {
      titleRu: 'Кадр 9 — отстранённый финал',
      titleEn: 'final pull-back shot',
      shotType: 'wide_shot',
      cameraAngle: 'eye_level',
      lens: 'lens_35mm',
    });
  }

  nextFrames[nextFrames.length - 1] = finalFrame;

  return nextFrames;
}

function applyEditingDirectorToNineFrames(editingDirector) {
  const normalized = normalizeEditingDirector(editingDirector);
  const logic = normalized.editingLogic || 'wide_to_close';
  const baseFrames = directorSequences[logic] || directorSequences.wide_to_close;
  const lensAdjustedFrames = baseFrames.map((frame) => ({
    ...frame,
    lens: chooseLensForPreset(normalized.focalLengthPreset, frame),
  }));
  const finalAdjustedFrames = applyFinalFrameType(lensAdjustedFrames, normalized.finalFrameType);

  return finalAdjustedFrames.map((frame, index) => ({
    ...frame,
    index,
  }));
}

function normalizeStoryboardFrames(candidate = []) {
  return Array.isArray(candidate)
    ? candidate
        .filter((frame) => frame && typeof frame === 'object')
        .map((frame, index) => ({
          titleRu: typeof frame.titleRu === 'string' ? frame.titleRu : `Кадр ${index + 1}`,
          titleEn: typeof frame.titleEn === 'string' ? frame.titleEn : `frame ${index + 1}`,
          shotType: typeof frame.shotType === 'string' ? frame.shotType : 'medium_shot',
          cameraAngle: typeof frame.cameraAngle === 'string' ? frame.cameraAngle : 'eye_level',
          lens: focalLengthLogic[frame.lens] ? frame.lens : 'lens_50mm',
          index,
        }))
        .slice(0, 9)
    : [];
}

function normalizeReferenceInsertSettings(candidate = {}) {
  const insertMode = referenceInsertModes.some((mode) => mode.value === candidate?.insertMode)
    ? candidate.insertMode
    : initialReferenceInsertSettings.insertMode;

  return {
    autoInsertAfterAnalysis:
      typeof candidate?.autoInsertAfterAnalysis === 'boolean'
        ? candidate.autoInsertAfterAnalysis
        : initialReferenceInsertSettings.autoInsertAfterAnalysis,
    insertMode,
  };
}

function normalizeReferenceObject(candidate = {}) {
  return candidate && typeof candidate === 'object' && !Array.isArray(candidate) ? candidate : {};
}

function normalizeForm(candidate = {}) {
  const merged = { ...initialForm, ...(candidate || {}) };
  const normalizedTags = Array.isArray(merged.tags)
    ? [...new Set(merged.tags.filter((tag) => typeof tag === 'string' && tag.trim() && allowedPromptTags.has(tag)))]
    : initialForm.tags;

  return {
    ...merged,
    theme: typeof merged.theme === 'string' ? merged.theme : initialForm.theme,
    character: typeof merged.character === 'string' ? merged.character : initialForm.character,
    style: ensureOption(merged.style, styleOptions, initialForm.style),
    camera: ensureOption(merged.camera, cameraOptions, initialForm.camera),
    shotType: ensureOption(merged.shotType, shotTypeOptions, initialForm.shotType),
    lighting: ensureOption(merged.lighting, lightingOptions, initialForm.lighting),
    cameraProfile: ensureOption(merged.cameraProfile, cameraProfileOptions, initialForm.cameraProfile),
    colorPalette: ensureOption(merged.colorPalette, colorPaletteOptions, initialForm.colorPalette),
    sceneState: ensureOption(merged.sceneState, sceneStateOptions, initialForm.sceneState),
    viewerRole: ensureOption(merged.viewerRole, viewerRoleOptions, initialForm.viewerRole),
    lens: ensureOption(merged.lens, lensOptions, initialForm.lens),
    atmosphere: ensureOption(merged.atmosphere, atmosphereOptions, initialForm.atmosphere),
    mood: ensureOption(merged.mood, moodOptions, initialForm.mood),
    format: ensureOption(merged.format, formatOptions, initialForm.format),
    referenceNote: typeof merged.referenceNote === 'string' ? merged.referenceNote : '',
    referencePromptFullEn:
      typeof merged.referencePromptFullEn === 'string' ? merged.referencePromptFullEn : merged.referenceNote || '',
    referenceLayers: normalizeReferenceObject(merged.referenceLayers),
    referenceAnalysisRu: normalizeReferenceObject(merged.referenceAnalysisRu),
    referenceNegativeAdditions:
      typeof merged.referenceNegativeAdditions === 'string' ? merged.referenceNegativeAdditions : '',
    referenceAutoInserted: Boolean(merged.referenceAutoInserted),
    referenceInsertMode: referenceInsertModes.some((mode) => mode.value === merged.referenceInsertMode)
      ? merged.referenceInsertMode
      : initialReferenceInsertSettings.insertMode,
    tags: normalizedTags.length ? normalizedTags : initialForm.tags,
  };
}

function readStoredAppState() {
  if (!hasStorage()) {
    return {
      form: initialForm,
      submittedForm: initialForm,
      settingsLocked: false,
      modelCasting: initialModelCasting,
      modelCastingUsed: false,
      editingDirector: initialEditingDirector,
      storyboardFrames: [],
      referenceInsertSettings: initialReferenceInsertSettings,
    };
  }

  try {
    const raw = window.localStorage.getItem(appStorageKey);
    if (!raw) {
      return {
        form: initialForm,
        submittedForm: initialForm,
        settingsLocked: false,
        modelCasting: initialModelCasting,
        modelCastingUsed: false,
        editingDirector: initialEditingDirector,
        storyboardFrames: [],
        referenceInsertSettings: initialReferenceInsertSettings,
      };
    }

    const parsed = JSON.parse(raw);
    const form = normalizeForm(parsed.form);
    const submittedForm = normalizeForm(parsed.submittedForm || parsed.form);
    const modelCasting = normalizeModelCasting(parsed.modelCasting);
    const editingDirector = normalizeEditingDirector(parsed.editingDirector);
    const storedStoryboardFrames = normalizeStoryboardFrames(parsed.storyboardFrames);
    const referenceInsertSettings = normalizeReferenceInsertSettings(parsed.referenceInsertSettings);
    const storyboardFrames =
      storedStoryboardFrames.length || !editingDirector.enabled
        ? storedStoryboardFrames
        : applyEditingDirectorToNineFrames(editingDirector);

    return {
      form,
      submittedForm,
      settingsLocked: Boolean(parsed.settingsLocked),
      modelCasting,
      modelCastingUsed: Boolean(parsed.modelCastingUsed) || Boolean(buildModelCastingPrompt(modelCasting)),
      editingDirector,
      storyboardFrames,
      referenceInsertSettings,
    };
  } catch {
    return {
      form: initialForm,
      submittedForm: initialForm,
      settingsLocked: false,
      modelCasting: initialModelCasting,
      modelCastingUsed: false,
      editingDirector: initialEditingDirector,
      storyboardFrames: [],
      referenceInsertSettings: initialReferenceInsertSettings,
    };
  }
}

function persistAppState({
  form,
  submittedForm,
  settingsLocked,
  modelCasting,
  modelCastingUsed,
  editingDirector,
  storyboardFrames,
  referenceInsertSettings,
}) {
  if (!hasStorage()) {
    return;
  }

  let previous = {};

  try {
    previous = JSON.parse(window.localStorage.getItem(appStorageKey) || '{}');
  } catch {
    previous = {};
  }

  const nextForm = normalizeForm(form || previous.form);
  const nextSubmittedForm = normalizeForm(submittedForm || previous.submittedForm || nextForm);
  const nextModelCasting = normalizeModelCasting(modelCasting || previous.modelCasting);
  const nextEditingDirector = normalizeEditingDirector(editingDirector || previous.editingDirector);
  const nextStoryboardFrames = normalizeStoryboardFrames(storyboardFrames || previous.storyboardFrames);
  const nextReferenceInsertSettings = normalizeReferenceInsertSettings(
    referenceInsertSettings || previous.referenceInsertSettings,
  );

  window.localStorage.setItem(
    appStorageKey,
    JSON.stringify({
      form: nextForm,
      submittedForm: nextSubmittedForm,
      settingsLocked: typeof settingsLocked === 'boolean' ? settingsLocked : Boolean(previous.settingsLocked),
      modelCasting: nextModelCasting,
      modelCastingUsed:
        typeof modelCastingUsed === 'boolean'
          ? modelCastingUsed
          : Boolean(previous.modelCastingUsed) || Boolean(buildModelCastingPrompt(nextModelCasting)),
      editingDirector: nextEditingDirector,
      storyboardFrames: nextStoryboardFrames,
      referenceInsertSettings: nextReferenceInsertSettings,
    }),
  );
}

function mergeWithLockedStyle(currentForm, nextForm, settingsLocked) {
  if (!settingsLocked) {
    return nextForm;
  }

  return lockedStyleFields.reduce(
    (result, field) => ({
      ...result,
      [field]: Array.isArray(currentForm[field]) ? [...currentForm[field]] : currentForm[field],
    }),
    { ...nextForm },
  );
}

const presetNameLabels = {
  'Dark Neo-Noir': 'Темный нео-нуар',
  Fashion: 'Фэшн',
  'Sci-Fi': 'Научная фантастика',
  Product: 'Предметная съемка',
};

const russianOptionLabels = {
  'cinematic realism': 'Кинематографичный реализм',
  'dark wet neo-noir editorial': 'Темный влажный нео-нуар / editorial',
  'luxury fashion film': 'Люксовый fashion-film',
  'dark sci-fi editorial': 'Темная sci-fi editorial съемка',
  'gothic fashion horror': 'Готический fashion-horror',
  'surreal premium ad': 'Сюрреалистичная премиальная реклама',
  'documentary elegance': 'Документальная элегантность',
  'neo-noir commercial': 'Нео-нуарная реклама',
  '35mm movie still': 'Кадр из 35mm фильма',
  'film noir': 'Фильм-нуар',
  chiaroscuro: 'Кьяроскуро / светотень',
  photorealism: 'Фотореализм',
  'dark fantasy': 'Темное фэнтези',
  grimdark: 'Мрачный grimdark',
  'cosmic horror': 'Космический хоррор',
  vintage: 'Винтаж',
  'soft focus': 'Мягкий фокус',
  gritty: 'Грубая фактура',
  'slow dolly-in camera movement': 'Медленный наезд камеры',
  'handheld close tracking movement': 'Ручное близкое следование камеры',
  'crane movement with controlled rise': 'Движение крана с контролируемым подъёмом',
  'subtle macro camera drift': 'Мягкое макро-скольжение камеры',
  'smooth orbit camera move': 'Плавный орбитальный облет камеры',
  'locked static camera': 'Статичная зафиксированная камера',
  'slow push through foreground blur': 'Медленное движение через размытый передний план',
  'slow overhead drift movement': 'Медленное скольжение сверху',
  'lateral tracking movement': 'Боковое трекинг-движение',
  'slow handheld breathing motion': 'Медленное живое движение ручной камеры',
  'AMBER / MEMORY — amber, warm brown, muted yellow; memory, intimacy, past':
    'Янтарь / память — янтарный, теплый коричневый, приглушенный желтый; память, интимность, прошлое',
  'COLD BLUE / CONTROL — steel blue, cold gray, cyan; control, distance, intellect':
    'Холодный синий / контроль — стальной синий, холодный серый, циан; контроль, дистанция, интеллект',
  'GREEN-GREY / SURVIVAL — green-gray, olive, dirty beige; survival, realism, exhaustion':
    'Зелено-серый / выживание — оливковый, грязный бежевый; реализм, усталость, выживание',
  'NEON TEAL / NIGHT DRIVE — teal, cyan, neon green; speed, danger, motion':
    'Неоновый teal / ночной драйв — teal, циан, неоновый зеленый; скорость, опасность, движение',
  'DESATURATED NATURAL / DOC — near monochrome, skin tones; honesty, dignity, silence':
    'Обесцвеченный natural / документальность — почти монохром, телесные тона; честность, достоинство, тишина',
  'WARM vs COLD CONFLICT — warm subject, cold background; conflict, choice, tension':
    'Теплое против холодного — теплый объект, холодный фон; конфликт, выбор, напряжение',
  'NOIR DARK / PRESSURE — deep blacks, hard shadows; threat, pressure, mystery':
    'Нуарая тьма / давление — глубокий черный, жесткие тени; угроза, давление, тайна',
  'SOFT DAYLIGHT / DISTANCE — pastel daylight tones; detachment, acceptance':
    'Мягкий дневной свет / дистанция — пастельный дневной тон; отстраненность, принятие',
  'DIRTY WARM / REAL LIFE — dusty yellow, tobacco, orange; daily life, imperfection':
    'Грязный теплый / реальная жизнь — пыльный желтый, табак, оранжевый; быт, несовершенство',
  'MYTHIC WARM / RITUAL — gold, ochre, dark warm tones; ritual, sacred, archetype':
    'Мифический теплый / ритуал — золото, охра, темные теплые тона; ритуал, сакральность, архетип',
  'Control / Dominance — strict geometry, slow push-in or static, observer under pressure':
    'Контроль / доминирование — строгая геометрия, медленный наезд или статика, наблюдатель под давлением',
  'Intimacy / Trust — warm skin tones, close up, static or subtle drift':
    'Интимность / доверие — теплые оттенки кожи, крупный план, статика или едва заметное движение',
  'Survival / Reality — green-grey realism, handheld minimal shake, witness role':
    'Выживание / реальность — зелено-серый реализм, легкая ручная камера, роль свидетеля',
  'Speed / Danger — neon teal motion, tracking or lateral tracking, action inside frame':
    'Скорость / опасность — неоновый teal, трекинг или боковое движение, действие внутри кадра',
  'Honesty / Presence — documentary restraint, close up, camera disappears':
    'Честность / присутствие — документальная сдержанность, крупный план, камера исчезает',
  'Inner Conflict — warm/cold separation, 3/4 profile, slow orbit or push':
    'Внутренний конфликт — разделение теплого и холодного, профиль 3/4, медленный облет или наезд',
  'Threat / Pressure — noir darkness, silhouette, hidden observer':
    'Угроза / давление — нуарная темнота, силуэт, скрытый наблюдатель',
  'Distance / Acceptance — soft daylight, long or wide shot, detached observer':
    'Дистанция / принятие — мягкий дневной свет, дальний или широкий план, отстраненный наблюдатель',
  'Daily Life / Imperfection — dirty warm palette, handheld natural framing':
    'Быт / несовершенство — грязная теплая палитра, естественная ручная камера',
  'Ritual / Myth — mythic warm symmetry, low angle wide or frontal, controlled movement':
    'Ритуал / миф — мифическая теплая симметрия, низкий широкий или фронтальный ракурс, контролируемое движение',
  observer: 'Наблюдатель',
  participant: 'Участник',
  'observer under pressure': 'Наблюдатель под давлением',
  'equal participant': 'Равный участник',
  witness: 'Свидетель',
  'body inside action': 'Тело внутри действия',
  'silent observer': 'Молчаливый наблюдатель',
  'psychological observer': 'Психологический наблюдатель',
  'hidden observer': 'Скрытый наблюдатель',
  'detached observer': 'Отстраненный наблюдатель',
  'nearby witness': 'Близкий свидетель',
  'observer of ceremony': 'Наблюдатель церемонии',
  '18–24mm wide lens': 'Широкий объектив 18–24 мм',
  '24–35mm wide cinematic lens': 'Широкий кинематографичный объектив 24–35 мм',
  '35–50mm natural perspective lens': 'Объектив 35–50 мм с естественной перспективой',
  '50–85mm portrait compression lens': 'Портретный объектив 50–85 мм с компрессией',
  '70–100mm detail insert lens': 'Объектив 70–100 мм для деталей',
  '85–105mm intimate portrait lens': 'Интимный портретный объектив 85–105 мм',
  'subtle film grain': 'Легкое пленочное зерно',
  'haze / fog': 'Дымка / туман',
  'dust in air': 'Пыль в воздухе',
  rain: 'Дождь',
  'wet reflections': 'Мокрые отражения',
  smoke: 'Дым',
  snow: 'Снег',
  'no atmosphere': 'Без атмосферных частиц',
  'mysterious and refined': 'Таинственно и утонченно',
  'confident and magnetic': 'Уверенно и магнетично',
  'calm futuristic tension': 'Спокойное футуристическое напряжение',
  'warm intimate atmosphere': 'Теплая интимная атмосфера',
  'epic and high-end': 'Эпично и дорого',
  'minimal, cold, precise': 'Минимально, холодно, точно',
  'unsettling intimate tension': 'Тревожная интимная напряженность',
  'haunted romantic melancholy': 'Призрачная романтическая меланхолия',
  'feverish nocturnal beauty': 'Лихорадочная ночная красота',
  'quiet dread and fragile elegance': 'Тихой страх и хрупкая элегантность',
  '16:9, 4K, 24 fps': '16:9, 4K, 24 кадра/с',
  '9:16, vertical social video': '9:16, вертикальное видео',
  '1:1, premium square frame': '1:1, премиальный квадратный кадр',
  '21:9, anamorphic widescreen': '21:9, анаморфный широкий кадр',
  '4:5, editorial feed format': '4:5, editorial-формат для ленты',
};

const tagGroupNameLabels = {
  'Reference Core': 'Ядро референсов',
  'Legacy Styles': 'Стили',
  'Legacy Qualities': 'Качество',
  'Legacy Moods': 'Настроение',
  'Legacy Sets': 'Локации',
};

const tagLabelMap = {
  'wet skin highlights': 'влажные блики на коже',
  'translucent golden fabric': 'полупрозрачная золотая ткань',
  'teal green shadows': 'зелено-teal тени',
  'amber practical lights': 'янтарные практические источники света',
  'decayed luxury interior': 'увядающий роскошный интерьер',
  'soft lens bloom': 'мягкое свечение объектива',
  'atmospheric haze': 'атмосферная дымка',
  'dust and smoke particles': 'частицы пыли и дыма',
  'foreground bokeh occlusion': 'размытые объекты на переднем плане',
  'intimate unsettling mood': 'интимное тревожное настроение',
  'gothic floral texture': 'готическая цветочная фактура',
  'sweat and glitter details': 'детали пота и блеска',
  'rain on glass': 'дождь на стекле',
  'worn velvet and lace': 'потертый бархат и кружево',
  'cinematic lighting': 'кинематографичный свет',
  '35mm': '35 мм',
  'depth of field': 'глубина резкости',
  bokeh: 'боке',
  'low light': 'низкий свет',
  'high contrast': 'высокий контраст',
  'intense shadows': 'глубокие тени',
  'ambient lighting': 'окружающий свет',
  reflections: 'отражения',
  'movie still': 'кадр из фильма',
  portrait: 'портрет',
  colorgrading: 'цветокоррекция',
  'limited palette': 'ограниченная палитра',
  'muted colors': 'приглушенные цвета',
  'volumetric lighting': 'объемный свет',
  'soft lighting': 'мягкий свет',
  'motion lines': 'линии движения',
  'slow motion': 'замедленное движение',
  parallax: 'параллакс',
  darkwave: 'darkwave',
  deathpunk: 'deathpunk',
  technopunk: 'technopunk',
  realistic: 'реалистично',
  detailed: 'детально',
  hyperdetailed: 'гипердетально',
  'sharp focus': 'резкий фокус',
  professional: 'профессионально',
  'studio quality': 'студийное качество',
  UHD: 'UHD',
  HDR: 'HDR',
  raytracing: 'трассировка лучей',
  'ambient occlusion': 'ambient occlusion',
  photojournalism: 'фотожурналистика',
  masterpiece: 'мастерская работа',
  ominous: 'зловеще',
  gloomy: 'мрачно',
  surreal: 'сюрреалистично',
  dramatic: 'драматично',
  horrific: 'ужасающе',
  terrifying: 'пугающе',
  emotional: 'эмоционально',
  dystopian: 'антиутопично',
  dark: 'темно',
  otherworldly: 'потусторонне',
  foggy: 'туманно',
  Victorian: 'викторианский',
  desolate: 'опустошенно',
  eldritch: 'лавкрафтовски',
  gothic: 'готично',
  mysterious: 'таинственно',
  grim: 'сурово',
  abandoned: 'заброшенно',
  spooky: 'жутко',
  'abandoned building': 'заброшенное здание',
  'haunted house': 'дом с призрачной атмосферой',
  prison: 'тюрьма',
  'hospital room': 'больничная палата',
  'dim bar': 'полутемный бар',
  'office covered in sticky notes': 'офис со стикерами на стенах',
  'floral wallpaper room': 'комната с цветочными обоями',
  'rainy window': 'дождливое окно',
  'street level view city': 'город с уровня улицы',
  'liminal space': 'лиминальное пространство',
  laboratory: 'лаборатория',
  hallway: 'коридор',
  forest: 'лес',
  field: 'поле',
  swamp: 'болото',
  'alien landscape': 'инопланетный пейзаж',
  'space station': 'космическая станция',
  theater: 'театр',
  library: 'библиотека',
  'underground cave': 'подземная пещера',
  'close up': 'крупный план',
  'extreme close up': 'экстремальный крупный план',
  'medium shot': 'средний план',
  'long shot': 'дальний план',
  'wide shot': 'широкий план',
  'panoramic shot': 'панорамный план',
  'eye level shot': 'камера на уровне глаз',
  'low angle shot': 'нижний ракурс',
  'high angle shot': 'верхний ракурс',
  'top-down shot': 'вид сверху',
  'drone shot': 'дрон-кадр',
  'Dutch angle': 'голландский угол',
  'side view': 'вид сбоку',
  '3/4 profile': 'профиль 3/4',
  'diagonal angle': 'диагональный ракурс',
  'behind shot': 'кадр со спины',
  'perspective depth': 'перспективная глубина',
  'interior shot': 'интерьерный кадр',
  'intentional blur': 'намеренное размытие',
  'action shot': 'экшен-кадр',
  'waist shot': 'план до талии',
  'legs shot': 'кадр ног',
  'dappled sunlight': 'пятнистый солнечный свет',
  'lens flare burst': 'сильный блик в объективе',
  'soft overhead light': 'мягкий верхний свет',
  'underexposed silhouette': 'недоэкспонированный силуэт',
  'rim lighting': 'контровой свет',
  'Rembrandt lighting': 'свет Рембрандта',
  'blue hour': 'синий час',
  'neon light': 'неоновый свет',
  'backlight glow': 'задняя световая окантовка',
  'moonlit skin': 'кожа в лунном свете',
  'colored practical lights': 'цветные практические источники',
  'high contrast light': 'контрастный свет',
  'soft shadow falloff': 'мягкое падение тени',
  'specular skin highlights': 'зеркальные блики на коже',
  CinemaScope: 'CinemaScope',
  'Kodak 400TX': 'Kodak 400TX',
  'Tri-X 400TX': 'Tri-X 400TX',
  VistaVision: 'VistaVision',
  Technirama: 'Technirama',
  'tintype photography': 'тинтайп-фотография',
  'ambrotype photography': 'амбротипия',
  'DSLR camera': 'DSLR-камера',
  'GoPro video': 'GoPro-видео',
  'disposable camera': 'одноразовая камера',
  Polaroid: 'Polaroid',
  'Fujifilm Superia': 'Fujifilm Superia',
  'Kodak Ektar': 'Kodak Ektar',
  'Kodak Gold 200': 'Kodak Gold 200',
  'Kodak Portra': 'Kodak Portra',
  '35mm film grain': 'зерно 35mm пленки',
  'analog color response': 'аналоговая цветопередача',
  'faded highlights': 'выцветшие хайлайты',
  'retro contrast': 'ретро-контраст',
  'AMBER / MEMORY': 'Янтарь / память',
  'COLD BLUE / CONTROL': 'Холодный синий / контроль',
  'GREEN-GREY / SURVIVAL': 'Зелено-серый / выживание',
  'NEON TEAL / NIGHT DRIVE': 'Неоновый teal / ночной драйв',
  'DESATURATED NATURAL / DOC': 'Обесцвеченный natural / документальность',
  'WARM vs COLD CONFLICT': 'Теплое против холодного',
  'NOIR DARK / PRESSURE': 'Нуарая тьма / давление',
  'SOFT DAYLIGHT / DISTANCE': 'Мягкий дневной свет / дистанция',
  'DIRTY WARM / REAL LIFE': 'Грязный теплый / реальная жизнь',
  'MYTHIC WARM / RITUAL': 'Мифический теплый / ритуал',
  'ritual symmetry': 'ритуальная симметрия',
  'strict geometry': 'строгая геометрия',
  'documentary restraint': 'документальная сдержанность',
};

function clean(value) {
  return String(value ?? '')
    .trim()
    .replace(/\s+/g, ' ');
}

function titleCase(value) {
  return value
    .split(' ')
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function sample(list) {
  return list[Math.floor(Math.random() * list.length)];
}

function sampleMany(list, count) {
  const copy = [...list];
  const result = [];

  while (copy.length > 0 && result.length < count) {
    const index = Math.floor(Math.random() * copy.length);
    result.push(copy.splice(index, 1)[0]);
  }

  return result;
}

function splitShotType(value) {
  const [english, russian] = value.split('—').map((part) => clean(part || ''));
  return {
    english: english || value,
    russian: russian ? `${english} — ${russian}` : value,
  };
}

function getRussianOptionLabel(value) {
  if (russianOptionLabels[value]) {
    return russianOptionLabels[value];
  }

  if (value.includes('—')) {
    const { english, russian } = splitShotType(value);
    return russian ? `${russian} (${english})` : english;
  }

  return value;
}

function getTagLabel(tag) {
  return tagLabelMap[tag] || getRussianOptionLabel(tag);
}

function splitNegativeTokens(value) {
  return clean(value)
    ? clean(value)
        .split(',')
        .map((token) => clean(token))
        .filter(Boolean)
    : [];
}

function getReferenceBasePrompt(form) {
  if (!form?.referenceAutoInserted) {
    return '';
  }

  return clean(form.referencePromptFullEn || form.referenceNote);
}

function getReferenceLayerValue(form, key, fallback = '') {
  const layers = normalizeReferenceObject(form?.referenceLayers);
  return clean(layers[key]) || fallback;
}

function buildReferenceRussianSummary(form) {
  const analysis = normalizeReferenceObject(form?.referenceAnalysisRu);
  const parts = [
    analysis.overallImage,
    analysis.wardrobe ? `Одежда: ${analysis.wardrobe}` : '',
    analysis.lighting ? `Свет: ${analysis.lighting}` : '',
    analysis.camera ? `Камера: ${analysis.camera}` : '',
    analysis.colorPalette ? `Палитра: ${analysis.colorPalette}` : '',
    analysis.atmosphere ? `Атмосфера: ${analysis.atmosphere}` : '',
  ].filter(Boolean);

  return parts.join(' ');
}

function getSpeechRecognitionConstructor() {
  if (typeof window === 'undefined') {
    return null;
  }

  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
}

function mergeVoiceText(currentValue, transcript) {
  const nextText = clean(transcript);

  if (!nextText) {
    return currentValue;
  }

  const base = String(currentValue || '').trim();
  return base ? `${base} ${nextText}` : nextText;
}

function rgbToHex(r, g, b) {
  return `#${[r, g, b].map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

function pickByTerm(options, term) {
  const lowerTerm = term.toLowerCase();
  return options.find((option) => option.toLowerCase().includes(lowerTerm)) || options[0];
}

function getDominantColors(samples) {
  const buckets = new Map();

  samples.forEach(({ r, g, b }) => {
    const key = [r, g, b].map((value) => Math.min(255, Math.round(value / 32) * 32)).join(',');
    buckets.set(key, (buckets.get(key) || 0) + 1);
  });

  return [...buckets.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([key]) => {
      const [r, g, b] = key.split(',').map(Number);
      return rgbToHex(r, g, b);
    });
}

function selectLighting({ brightness, contrast, saturation, warmth }) {
  if (brightness < 74 && contrast > 50) {
    return pickByTerm(lightingOptions, 'Underexposed');
  }
  if (saturation > 52 && Math.abs(warmth) > 20) {
    return pickByTerm(lightingOptions, 'Neon');
  }
  if (warmth < -14) {
    return pickByTerm(lightingOptions, 'Blue Hour');
  }
  if (brightness > 142 && warmth > 12) {
    return pickByTerm(lightingOptions, 'Lens Flare');
  }
  if (contrast > 46) {
    return pickByTerm(lightingOptions, 'Rim Lighting');
  }
  return pickByTerm(lightingOptions, 'Soft Overhead');
}

function selectAtmosphere({ brightness, contrast, saturation }) {
  if (brightness < 82 && contrast < 38) {
    return 'haze / fog';
  }
  if (brightness < 92) {
    return 'smoke';
  }
  if (saturation > 44 && contrast > 42) {
    return 'wet reflections';
  }
  return 'subtle film grain';
}

function selectColorPalette({ brightness, contrast, saturation, warmth, greenBias }) {
  if (brightness < 76 && contrastLabel(brightness, saturation, contrast) === 'hard') {
    return pickByTerm(colorPaletteOptions, 'NOIR DARK');
  }
  if (warmth < -16) {
    return pickByTerm(colorPaletteOptions, 'COLD BLUE');
  }
  if (greenBias > 8 && saturation < 48) {
    return pickByTerm(colorPaletteOptions, 'GREEN-GREY');
  }
  if (saturation > 52 && warmth < 6) {
    return pickByTerm(colorPaletteOptions, 'NEON TEAL');
  }
  if (warmth > 20 && brightness < 116) {
    return pickByTerm(colorPaletteOptions, 'MYTHIC WARM');
  }
  if (warmth > 10) {
    return pickByTerm(colorPaletteOptions, 'AMBER');
  }
  return pickByTerm(colorPaletteOptions, 'DESATURATED NATURAL');
}

function contrastLabel(brightness, saturation, contrast = 0) {
  if (contrast > 48 || (brightness < 82 && saturation > 30)) {
    return 'hard';
  }
  if (contrast < 24) {
    return 'soft';
  }
  return 'balanced';
}

function makeReferenceTags({ brightness, contrast, saturation, warmth }) {
  const tags = ['colorgrading'];

  if (brightness < 92) {
    tags.push('intense shadows');
  }
  if (contrast > 44) {
    tags.push('high contrast');
  }
  if (contrast < 28) {
    tags.push('muted colors');
  }
  if (saturation < 28) {
    tags.push('muted colors', 'limited palette');
  }
  if (saturation > 46) {
    tags.push('reflections');
  }
  if (warmth < -12) {
    tags.push('teal green shadows');
  }
  if (warmth > 14) {
    tags.push('amber practical lights');
  }

  return [...new Set(tags)];
}

function readImageElement(url) {
  return new Promise((resolve, reject) => {
    const image = new window.Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Не удалось прочитать изображение'));
    image.src = url;
  });
}

async function analyzeReferenceFile(file) {
  const url = URL.createObjectURL(file);
  const image = await readImageElement(url);
  const maxSize = 110;
  const scale = Math.min(1, maxSize / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d', { willReadFrequently: true });

  canvas.width = width;
  canvas.height = height;
  context.drawImage(image, 0, 0, width, height);

  const pixels = context.getImageData(0, 0, width, height).data;
  const samples = [];
  let luminanceSum = 0;
  let saturationSum = 0;
  let warmthSum = 0;
  let greenBiasSum = 0;

  for (let index = 0; index < pixels.length; index += 4) {
    const alpha = pixels[index + 3];
    if (alpha < 20) {
      continue;
    }

    const r = pixels[index];
    const g = pixels[index + 1];
    const b = pixels[index + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const saturation = max === 0 ? 0 : ((max - min) / max) * 100;

    samples.push({ r, g, b, luminance });
    luminanceSum += luminance;
    saturationSum += saturation;
    warmthSum += r - b;
    greenBiasSum += g - (r + b) / 2;
  }

  const count = Math.max(1, samples.length);
  const brightness = luminanceSum / count;
  const saturation = saturationSum / count;
  const warmth = warmthSum / count;
  const greenBias = greenBiasSum / count;
  const variance =
    samples.reduce((sum, sampleItem) => sum + (sampleItem.luminance - brightness) ** 2, 0) / count;
  const contrast = Math.sqrt(variance);
  const lighting = selectLighting({ brightness, contrast, saturation, warmth });
  const atmosphere = selectAtmosphere({ brightness, contrast, saturation });
  const colorPalette = selectColorPalette({ brightness, contrast, saturation, warmth, greenBias });
  const styleTags = makeReferenceTags({ brightness, contrast, saturation, warmth });
  const palette = getDominantColors(samples);
  const contrastState = contrastLabel(brightness, saturation, contrast);
  const brightnessRu =
    brightness < 86 ? 'низкая экспозиция' : brightness > 145 ? 'яркая экспозиция' : 'средняя экспозиция';
  const brightnessEn = brightness < 86 ? 'low exposure' : brightness > 145 ? 'bright exposure' : 'medium exposure';
  const contrastRu =
    contrastState === 'hard'
      ? 'жесткий контраст'
      : contrastState === 'soft'
        ? 'мягкий контраст'
        : 'сбалансированный контраст';
  const contrastEn =
    contrastState === 'hard' ? 'hard contrast' : contrastState === 'soft' ? 'soft contrast' : 'balanced contrast';
  const temperatureRu =
    warmth < -10 ? 'холодный зелено-синий уклон' : warmth > 12 ? 'теплый янтарный уклон' : 'нейтральная температура';
  const temperatureEn =
    warmth < -10 ? 'cool green-blue color bias' : warmth > 12 ? 'warm amber color bias' : 'neutral color temperature';
  const referencePromptFullEn = [
    'Use the uploaded reference transcription as the base visual layer',
    'preserve the overall image style, location, wardrobe silhouette, material textures, lighting behavior',
    `lighting: ${lighting}`,
    `camera language: cinematic reference framing, shot angle and depth of field from the uploaded image`,
    `color palette: ${colorPalette}; dominant sampled colors ${palette.join(', ')}`,
    `exposure and contrast: ${brightnessEn}, ${contrastEn}, ${temperatureEn}`,
    `atmosphere: ${atmosphere}`,
    'preserve skin realism, fabric texture, mood and environmental continuity',
    'do not copy the exact real person identity from the reference image',
  ].join(', ');
  const referenceLayers = {
    subjectIdentity: 'reference subject identity is not copied; use only non-identifying visual structure',
    face: 'preserve only the reference face lighting and camera treatment until model casting overrides appearance',
    skinTexture: `${brightnessEn}, ${contrastEn}, realistic skin response with visible texture`,
    hair: 'preserve hair lighting behavior from the reference unless model casting overrides hair',
    expression: 'preserve the emotional tension and micro-expression energy from the reference',
    bodyPosture: 'preserve pose rhythm and body posture language from the reference',
    wardrobe: 'preserve the visible wardrobe silhouette, styling and garment design from the reference image',
    materials: 'preserve fabric texture, reflective behavior and material density from the reference image',
    lighting: `${lighting}; ${brightnessEn}, ${contrastEn}, ${temperatureEn}`,
    camera: 'preserve reference framing, shot angle, lens feeling and depth of field',
    location: 'preserve the reference location and environmental context',
    colorPalette: `${colorPalette}; sampled colors ${palette.join(', ')}`,
    atmosphere,
    realismDetails: 'photorealistic skin, natural texture, fabric detail, coherent light response',
  };
  const analysisRu = {
    overallImage: `${brightnessRu}, ${contrastRu}, ${temperatureRu}; референс используется как базовый визуальный слой.`,
    subject: 'Личность человека не определяется и не копируется; сохраняется только визуальная структура кадра.',
    face: 'Сохраняется свет на лице и крупность, внешность может быть заменена модельным кастингом.',
    microExpression: 'Сохраняется эмоциональная энергия и микровыражение кадра.',
    skinTexture: `${brightnessRu}, ${contrastRu}, реалистичная фактура кожи без копирования личности.`,
    hair: 'Сохраняется поведение света на волосах, если его не переопределяет модельный кастинг.',
    wardrobe: 'Сохраняется одежда, силуэт, материалы и фактуры из референса.',
    pose: 'Сохраняется пластика позы и положение тела из референса.',
    lighting: lighting,
    camera: 'Сохраняется ракурс, ощущение объектива и глубина резкости референса.',
    colorPalette: `${colorPalette}; палитра ${palette.join(', ')}`,
    atmosphere,
    realismDetails: 'Фотореализм, фактура ткани, натуральная кожа, согласованный свет.',
    negativeNotes: 'Не копировать точное лицо, реальную личность или celebrity likeness.',
  };

  return {
    url,
    name: file.name,
    palette,
    lighting,
    atmosphere,
    colorPalette,
    styleTags,
    metrics: {
      brightness: Math.round(brightness),
      contrast: Math.round(contrast),
      saturation: Math.round(saturation),
      warmth: Math.round(warmth),
    },
    transcription: `Транскрибация фото: ${brightnessRu}, ${contrastRu}, ${temperatureRu}; доминирующая палитра ${palette.join(', ')}; рекомендованный свет: ${lighting}; атмосфера: ${atmosphere}; цветовой пресет: ${colorPalette}.`,
    referencePrompt: `Reference image style transcription: ${brightnessEn}, ${contrastEn}, ${temperatureEn}; dominant palette ${palette.join(', ')}; recommended lighting ${lighting}; atmosphere ${atmosphere}; color palette ${colorPalette}.`,
    referencePromptFullEn,
    promptFragmentEn: referencePromptFullEn,
    referenceLayers,
    structuredAnalysis: analysisRu,
    analysisRu,
    negativePromptAdditions: referenceModelOverrideNegativeTokens.join(', '),
    autoInserted: false,
  };
}

function getFrameShotLabel(frame) {
  return shotTypePromptLabels[frame.shotType] || { ru: frame.shotType, en: frame.shotType.replaceAll('_', ' ') };
}

function getFrameAngleLabel(frame) {
  return cameraAnglePromptLabels[frame.cameraAngle] || { ru: frame.cameraAngle, en: frame.cameraAngle.replaceAll('_', ' ') };
}

function getFrameLensLabel(frame) {
  return focalLengthLogic[frame.lens]?.label || frame.lens.replace('lens_', '');
}

function buildStoryboardPreviewLines(frames) {
  return normalizeStoryboardFrames(frames).map((frame) => {
    const shot = getFrameShotLabel(frame);
    const angle = getFrameAngleLabel(frame);

    return `${frame.index + 1}. ${shot.ru} — ${getFrameLensLabel(frame)}, ${angle.ru}`;
  });
}

function buildStoryboardFramePrompts(form, modelCasting, editingDirector, storyboardFrames) {
  const normalizedEditingDirector = normalizeEditingDirector(editingDirector);
  const frames = normalizeStoryboardFrames(storyboardFrames);

  if (!normalizedEditingDirector.enabled || !frames.length) {
    return [];
  }

  const theme = clean(form.theme) || 'premium cinematic scene';
  const character = clean(form.character) || 'main character';
  const style = clean(form.style) || 'cinematic realism';
  const lighting = splitShotType(clean(form.lighting) || 'Dappled Sunlight — cinematic light');
  const palette = splitShotType(clean(form.colorPalette) || 'AMBER / MEMORY — amber, warm brown, muted yellow');
  const atmosphere = clean(form.atmosphere) || 'subtle film grain';
  const mood = clean(form.mood) || 'mysterious and refined';
  const format = clean(form.format) || '16:9, 4K, 24 fps';
  const referenceBasePrompt = getReferenceBasePrompt(form);
  const modelCastingOverridePrompt = buildModelCastingOverridePrompt(modelCasting);
  const editingDirectorPrompt = buildEditingDirectorPrompt(normalizedEditingDirector);
  const referenceContinuity = referenceBasePrompt
    ? 'same reference wardrobe, lighting, color palette and atmosphere across all nine frames'
    : '';
  const modelContinuity = modelCastingOverridePrompt ? 'same selected model casting DNA across all nine frames' : '';

  return frames.map((frame) => {
    const shot = getFrameShotLabel(frame);
    const angle = getFrameAngleLabel(frame);
    const lens = focalLengthLogic[frame.lens] || focalLengthLogic.lens_50mm;

    const prompt = [
      `Frame ${frame.index + 1} of 9`,
      `${titleCase(style)} fashion editorial image about ${theme}`,
      `main subject: ${character}`,
      referenceBasePrompt ? `base reference layer: ${referenceBasePrompt}` : '',
      modelCastingOverridePrompt,
      editingDirectorPrompt ? `editing direction: ${editingDirectorPrompt}` : '',
      `frame role: ${frame.titleEn}`,
      `shot type: ${shot.en}`,
      `camera angle: ${angle.en}`,
      `lens: ${lens.label}, ${lens.useFor}`,
      `lighting: ${lighting.english}`,
      `color palette: ${palette.english}`,
      `atmosphere: ${atmosphere}`,
      `mood: ${mood}`,
      referenceContinuity,
      modelContinuity,
      `format: ${format}`,
      'photorealistic fashion editorial image',
      'professional cinematic shot planning',
      'visually consistent model, wardrobe, lighting and location across the full nine-frame sequence',
    ]
      .filter(Boolean)
      .join(', ');

    return {
      ...frame,
      prompt,
      preview: `${frame.index + 1}. ${shot.ru} — ${lens.label}, ${angle.ru}`,
    };
  });
}

function buildPrompts(
  form,
  modelCasting = initialModelCasting,
  modelCastingUsed = false,
  editingDirector = initialEditingDirector,
  storyboardFrames = [],
) {
  const theme = clean(form.theme) || 'premium cinematic scene';
  const character = clean(form.character) || 'main character';
  const style = clean(form.style) || 'cinematic realism';
  const camera = clean(form.camera) || 'slow dolly-in camera movement';
  const shotType = clean(form.shotType) || 'Close Up — крупный план с повышенной детализацией лица или объекта';
  const shot = splitShotType(shotType);
  const lighting = clean(form.lighting) || 'Dappled Sunlight — солнечный свет через листья или объекты, пятна света и тени';
  const light = splitShotType(lighting);
  const cameraProfile = clean(form.cameraProfile) || 'CinemaScope — широкий киноформат 2.35:1 для эпичных широких кадров';
  const profile = splitShotType(cameraProfile);
  const colorPalette = clean(form.colorPalette) || 'AMBER / MEMORY — amber, warm brown, muted yellow; memory, intimacy, past';
  const palette = splitShotType(colorPalette);
  const sceneState = clean(form.sceneState) || 'Control / Dominance — strict geometry, slow push-in or static, observer under pressure';
  const state = splitShotType(sceneState);
  const viewerRole = clean(form.viewerRole) || 'observer';
  const lens = clean(form.lens) || '18–24mm wide lens';
  const atmosphere = clean(form.atmosphere) || 'subtle film grain';
  const mood = clean(form.mood) || 'mysterious and refined';
  const format = clean(form.format) || '16:9, 4K, 24 fps';
  const referenceBasePrompt = getReferenceBasePrompt(form);
  const referenceSummaryRu = buildReferenceRussianSummary(form);
  const hasReferenceLayer = Boolean(referenceBasePrompt);
  const tags = [...new Set(form.tags || [])].filter(Boolean);
  const tagLine = tags.length ? `Style tags: ${tags.join(', ')}` : '';
  const ruTagLine = tags.length ? `Теги стиля: ${tags.join(', ')}` : '';
  const normalizedModelCasting = normalizeModelCasting(modelCasting);
  const modelCastingRawPrompt = buildModelCastingPrompt(normalizedModelCasting);
  const modelCastingOverridePrompt = buildModelCastingOverridePrompt(normalizedModelCasting);
  const modelCastingLabels = buildModelCastingSelectedLabels(normalizedModelCasting);
  const hasModelCastingOverride = Boolean(modelCastingOverridePrompt);
  const ruModelCastingLine = modelCastingLabels.length
    ? hasReferenceLayer
      ? `Модельный кастинг заменяет внешность модели из референса: ${modelCastingLabels.join(', ')}.`
      : `Модельный кастинг: ${modelCastingLabels.join(', ')}.`
    : '';
  const editingDirectorPrompt = buildEditingDirectorPrompt(editingDirector);
  const editingDirectorLabels = buildEditingDirectorSelectedLabels(editingDirector);
  const editingDirectorLine = editingDirectorPrompt ? `Editing direction: ${editingDirectorPrompt}` : '';
  const ruEditingDirectorLine = editingDirectorLabels.length ? `Режиссура монтажа: ${editingDirectorLabels.join(', ')}.` : '';
  const storyboardPrompts = buildStoryboardFramePrompts(form, normalizedModelCasting, editingDirector, storyboardFrames);
  const storyboardPrompt = storyboardPrompts.length
    ? storyboardPrompts.map((frame) => `${frame.titleRu}\n${frame.prompt}`).join('\n\n')
    : 'Раскадровка пока не собрана. Открой блок «Режиссёр монтажа» и нажми «Собрать раскадровку как режиссёр».';
  const wardrobePrompt = getReferenceLayerValue(form, 'wardrobe', '');
  const materialPrompt = getReferenceLayerValue(form, 'materials', '');
  const referenceCameraPrompt = getReferenceLayerValue(form, 'camera', '');
  const referenceLightingPrompt = getReferenceLayerValue(form, 'lighting', '');
  const referenceAtmospherePrompt = getReferenceLayerValue(form, 'atmosphere', '');
  const referenceRealismPrompt = getReferenceLayerValue(form, 'realismDetails', '');
  const wardrobeLayer = [wardrobePrompt, materialPrompt].filter(Boolean).join(', ');
  const lightingLayer = [
    `Lighting setup: ${light.english}`,
    referenceLightingPrompt ? `reference lighting behavior: ${referenceLightingPrompt}` : '',
    'controlled premium contrast, soft highlights, rich shadows, elegant reflections',
  ]
    .filter(Boolean)
    .join(', ');
  const cameraLayer = [
    `Shot type and angle: ${shot.english}`,
    `Camera movement: ${camera}`,
    `Camera and film profile: ${profile.english}`,
    `Lens: ${lens}`,
    referenceCameraPrompt ? `reference camera continuity: ${referenceCameraPrompt}` : '',
  ]
    .filter(Boolean)
    .join(', ');
  const atmosphereLayer = [
    `Color palette: ${palette.english}`,
    `Scene intention: ${state.english}`,
    `Viewer role: ${viewerRole}`,
    `Atmosphere: ${atmosphere}`,
    referenceAtmospherePrompt ? `reference atmosphere: ${referenceAtmospherePrompt}` : '',
    `Mood: ${mood}`,
    tagLine,
    referenceRealismPrompt,
    'high-end commercial cinematography, detailed environment, natural motion, coherent temporal continuity',
    `Format: ${format}`,
  ]
    .filter(Boolean)
    .join(', ');
  const baseSceneLayer = `${titleCase(style)} video scene about ${theme}`;
  const userCharacterLayer = `Main subject requested by user: ${character}`;
  const referenceLayer = hasReferenceLayer ? `Reference photo auto-inserted as base visual layer: ${referenceBasePrompt}` : '';
  const modelLayer = hasModelCastingOverride
    ? hasReferenceLayer
      ? `Keep the reference lighting, wardrobe, pose, camera and atmosphere, but replace the model appearance with: ${modelCastingRawPrompt}. ${modelCastingOverridePrompt}`
      : `Model casting DNA: ${modelCastingRawPrompt}`
    : '';
  const enPrompt = [
    baseSceneLayer,
    referenceLayer,
    userCharacterLayer,
    modelLayer,
    wardrobeLayer ? `Wardrobe and materials preserved from reference: ${wardrobeLayer}` : '',
    lightingLayer,
    cameraLayer,
    atmosphereLayer,
    editingDirectorLine,
  ]
    .filter(Boolean)
    .map((part) => `${part}.`)
    .join(' ');

  const ruPrompt = [
    `Видеосцена в стиле ${style}: ${theme}.`,
    hasReferenceLayer
      ? `Референс-фото автоматически используется как базовый визуальный слой: ${referenceSummaryRu || form.referenceNote}.`
      : '',
    `Главный объект: ${character}.`,
    ruModelCastingLine,
    hasReferenceLayer && hasModelCastingOverride
      ? 'Сохраняем из референса свет, одежду, позу, камеру, палитру, атмосферу и фактуры, но внешность модели заменяем выбранным модельным кастингом.'
      : '',
    ruEditingDirectorLine,
    `План и ракурс: ${shot.russian}.`,
    `Движение камеры: ${camera}.`,
    `Световая схема: ${light.russian}.`,
    `Тип камеры / пленки: ${profile.russian}.`,
    `Объектив: ${lens}.`,
    `Палитра: ${palette.russian}.`,
    `Состояние сцены: ${state.russian}.`,
    `Роль зрителя: ${viewerRole}.`,
    `Атмосфера: ${atmosphere}.`,
    `Настроение: ${mood}.`,
    ruTagLine,
    wardrobeLayer ? `Одежда и материалы из референса: ${wardrobeLayer}.` : '',
    'Свет: премиальный контраст, мягкие блики, глубокие тени, аккуратные отражения.',
    'Визуальный язык: дорогая рекламная кинематография, детальная среда, естественное движение, стабильная непрерывность кадра.',
    `Формат: ${format}.`,
  ]
    .filter(Boolean)
    .join(' ');

  const animationPrompt = [
    `Animate the scene with ${camera}.`,
    `Keep the composition anchored to this shot language: ${shot.english}.`,
    `Preserve the lighting behavior: ${light.english}.`,
    hasReferenceLayer
      ? `Use the auto-inserted reference base layer as the visual continuity target: ${referenceBasePrompt}.`
      : '',
    hasReferenceLayer ? 'Preserve reference wardrobe, lighting, color palette, camera angle and atmosphere across frames.' : '',
    `Preserve the camera and film profile: ${profile.english}.`,
    `Preserve lens behavior (${lens}), palette (${palette.english}), and atmosphere (${atmosphere}) across frames.`,
    editingDirectorPrompt ? `Follow this editing direction across the shot sequence: ${editingDirectorPrompt}.` : '',
    `Keep the subject ${character} visually consistent across frames.`,
    hasModelCastingOverride
      ? `Use the same selected model casting DNA across all frames and override only the model appearance: ${modelCastingRawPrompt}.`
      : '',
    tags.length
      ? `Preserve these temporal style cues: ${tags.join(', ')}.`
      : 'Preserve the scene style consistently across frames.',
    'Use subtle environmental motion, controlled parallax, realistic fabric and light movement, breathing haze, stable focus pulls, no abrupt cuts.',
    `Maintain the ${mood} atmosphere and ${style} look for the full duration.`,
  ].join(' ');
  const negativePromptTokens = [
    ...baseNegativeTokens,
    ...(hasReferenceLayer ? referenceIdentityNegativeTokens : []),
    ...(modelCastingUsed || hasModelCastingOverride ? modelCastingNegativeTokens : []),
    ...(hasReferenceLayer && hasModelCastingOverride ? referenceModelOverrideNegativeTokens : []),
    ...splitNegativeTokens(form.referenceNegativeAdditions),
  ];
  const negativePrompt = [...new Set(negativePromptTokens)].join(', ');
  const promptLayers = [
    {
      title: '1. Базовая сцена',
      status: 'активно',
      text: baseSceneLayer,
    },
    {
      title: '2. Референс-фото',
      status: hasReferenceLayer ? 'автоматически добавлено' : 'нет фото',
      text: hasReferenceLayer
        ? 'Используется как базовый визуальный слой: свет, одежда, камера, цвет, атмосфера и фактуры сохраняются.'
        : 'Загрузи фото, чтобы снять стиль, свет, палитру и атмосферу.',
    },
    {
      title: '3. Ручной prompt персонажа',
      status: 'активно',
      text: character,
    },
    {
      title: '4. Модельный кастинг',
      status: hasModelCastingOverride ? 'override внешности' : 'не выбран',
      text: hasModelCastingOverride
        ? modelCastingLabels.join(', ')
        : 'Можно заменить тип лица, визуальный тип, кожу, волосы, взгляд, тело и пластику.',
    },
    {
      title: '5. Одежда',
      status: hasReferenceLayer ? 'сохраняется из референса' : 'из prompt',
      text: wardrobeLayer || 'Одежда задаётся ручным описанием персонажа.',
    },
    {
      title: '6. Свет',
      status: hasReferenceLayer ? 'сохраняется + уточняется' : 'из настроек',
      text: lightingLayer,
    },
    {
      title: '7. Камера',
      status: hasReferenceLayer ? 'сохраняется + уточняется' : 'из настроек',
      text: cameraLayer,
    },
    {
      title: '8. Атмосфера',
      status: hasReferenceLayer ? 'сохраняется + уточняется' : 'из настроек',
      text: atmosphereLayer,
    },
    {
      title: '9. Negative prompt',
      status: 'активно',
      text: negativePrompt,
    },
  ];
  const logicPreview = [
    'Активная логика:',
    hasReferenceLayer
      ? 'Референс-фото: используется как базовый визуальный слой.'
      : 'Референс-фото: пока не используется.',
    hasModelCastingOverride
      ? 'Модельный кастинг: заменяет внешность модели из референса.'
      : 'Модельный кастинг: пока не заменяет внешность.',
    'Сохраняется из референса: свет, одежда, камера, цвет, атмосфера, фактуры.',
    'Меняется через модельный кастинг: тип лица, визуальный тип, кожа, волосы, взгляд, тело, пластика.',
  ];

  return {
    enPrompt,
    ruPrompt,
    negativePrompt,
    animationPrompt,
    storyboardPrompt,
    storyboardPreview: storyboardPrompts.map((frame) => frame.preview),
    promptLayers,
    logicPreview,
  };
}

function Icon(icon, props = {}) {
  return h(icon, { size: 18, strokeWidth: 1.9, ...props });
}

function Field({ label, children }) {
  return h('label', { className: 'field' }, h('span', null, label), children);
}

function IconButton({ label, children, onClick }) {
  return h(
    'button',
    {
      className: 'icon-button',
      type: 'button',
      'aria-label': label,
      title: label,
      onClick,
    },
    children,
  );
}

async function copyToClipboard(value) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(value);
    return;
  }

  const helper = document.createElement('textarea');
  helper.value = value;
  helper.setAttribute('readonly', '');
  helper.style.position = 'fixed';
  helper.style.opacity = '0';
  document.body.appendChild(helper);
  helper.select();
  document.execCommand('copy');
  document.body.removeChild(helper);
}

function SettingsLock({ checked, onToggle }) {
  return h(
    'button',
    {
      className: checked ? 'settings-lock settings-lock--active' : 'settings-lock',
      type: 'button',
      role: 'switch',
      'aria-checked': String(checked),
      onClick: onToggle,
    },
    h('span', { className: 'settings-lock__switch', 'aria-hidden': 'true' }, h('span', null)),
    h(
      'span',
      { className: 'settings-lock__copy' },
      h('strong', null, 'Фиксировать стилистику'),
      h(
        'span',
        null,
        checked
          ? 'Включено: пресеты и случайный промпт сохраняют стиль, свет, камеру и формат.'
          : 'Выключено: пресеты и случайный промпт могут менять все настройки.',
      ),
    ),
  );
}

function OutputCard({ title, icon, value }) {
  const [copied, setCopied] = useState(false);

  async function copyValue() {
    await copyToClipboard(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  return h(
    'section',
    { className: 'output-card' },
    h(
      'div',
      { className: 'output-card__top' },
      h('div', { className: 'output-card__title' }, icon, h('h2', null, title)),
      h(IconButton, { label: `Скопировать ${title}`, onClick: copyValue }, Icon(Copy)),
    ),
    h('p', null, value),
    h('span', { className: `copy-state ${copied ? 'copy-state--visible' : ''}` }, 'Скопировано'),
  );
}

function buildCodexImageTestRequest({ enPrompt, negativePrompt, format }) {
  return [
    'Сгенерируй тестовую картинку сразу, без дополнительных вопросов.',
    'Используй этот промпт как готовое ТЗ для изображения.',
    '',
    `Формат кадра: ${format}.`,
    '',
    'EN PROMPT:',
    enPrompt,
    '',
    'NEGATIVE PROMPT:',
    negativePrompt,
  ].join('\n');
}

function CodexImageTestCard({ prompts, format }) {
  const [copied, setCopied] = useState(false);
  const codexRequest = buildCodexImageTestRequest({
    enPrompt: prompts.enPrompt,
    negativePrompt: prompts.negativePrompt,
    format,
  });

  async function copyCodexRequest() {
    await copyToClipboard(codexRequest);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1400);
  }

  return h(
    'section',
    { className: 'codex-test-card' },
    h(
      'div',
      { className: 'codex-test-card__top' },
      h(
        'div',
        { className: 'codex-test-card__title' },
        Icon(ImagePlus),
        h('div', null, h('h2', null, 'Тестовая картинка через Codex'), h('p', null, 'Для личной проверки без платного API в публичном сайте')),
      ),
      h(IconButton, { label: 'Скопировать задание для Codex', onClick: copyCodexRequest }, Icon(Copy)),
    ),
    h(
      'div',
      { className: 'codex-test-card__body' },
      h('p', null, 'Нажми кнопку, вставь текст сюда в чат, и я сразу сгенерирую изображение по собранному prompt.'),
      h(
        'button',
        { className: 'secondary-action', type: 'button', onClick: copyCodexRequest },
        Icon(Wand2),
        'Скопировать пакет для Codex',
      ),
    ),
    h('span', { className: `copy-state ${copied ? 'copy-state--visible' : ''}` }, 'Пакет скопирован'),
  );
}

function PromptLayersPanel({ layers, logicPreview }) {
  return h(
    'section',
    { className: 'prompt-layers-panel' },
    h(
      'div',
      { className: 'prompt-layers-panel__top' },
      h('div', null, h('h2', null, 'Логика слоёв prompt'), h('p', null, 'Что сейчас влияет на итоговый prompt')),
      h('div', { className: 'prompt-layers-panel__badge' }, 'Layer editor'),
    ),
    h(
      'div',
      { className: 'prompt-logic-preview' },
      logicPreview.map((line) => h('p', { key: line }, line)),
    ),
    h(
      'div',
      { className: 'prompt-layer-list' },
      layers.map((layer) =>
        h(
          'article',
          { key: layer.title, className: 'prompt-layer-item' },
          h(
            'div',
            { className: 'prompt-layer-item__top' },
            h('h3', null, layer.title),
            h('span', null, layer.status),
          ),
          h('p', null, layer.text),
        ),
      ),
    ),
  );
}

function SelectField({ label, value, options, onChange }) {
  return h(
    Field,
    { label },
    h(
      'select',
      { value, onChange: (event) => onChange(event.target.value) },
      options.map((option) =>
        h(
          'option',
          {
            key: option,
            value: option,
            selected: option === value,
          },
          getRussianOptionLabel(option),
        ),
      ),
    ),
  );
}

function ModelCastingSelectField({ field, value, onChange }) {
  const options = modelCastingOptions[field] || [];

  return h(
    Field,
    { label: modelCastingFieldLabels[field] || field },
    h(
      'select',
      { value, onChange: (event) => onChange(field, event.target.value) },
      h('option', { value: '', selected: !value }, 'Не выбрано'),
      options.map((option) =>
        h(
          'option',
          {
            key: option.value,
            value: option.value,
            selected: option.value === value,
          },
          option.labelRu,
        ),
      ),
    ),
  );
}

function ModelCastingPanel({ modelCasting, isOpen, onToggle, onChange, onReset, onRebuild }) {
  const selectedLabels = buildModelCastingSelectedLabels(modelCasting);
  const englishPrompt = buildModelCastingPrompt(modelCasting);

  return h(
    'section',
    { className: isOpen ? 'model-casting model-casting--open' : 'model-casting' },
    h(
      'button',
      {
        className: 'model-casting__trigger',
        type: 'button',
        'aria-expanded': String(isOpen),
        onClick: onToggle,
      },
      h(
        'span',
        { className: 'model-casting__heading' },
        h('strong', null, 'Модельный кастинг'),
        h('span', null, 'Настрой лицо, типаж, кожу, взгляд и fashion-энергию модели'),
      ),
      h(
        'span',
        { className: 'model-casting__toggle' },
        isOpen ? 'Скрыть настройки' : 'Открыть настройки',
        Icon(ChevronDown, { className: 'model-casting__chevron' }),
      ),
    ),
    isOpen
      ? h(
          'div',
          { className: 'model-casting__body' },
          h(
            'div',
            { className: 'model-casting__grid' },
            Object.keys(modelCastingOptions).map((field) =>
              h(ModelCastingSelectField, {
                key: field,
                field,
                value: modelCasting[field] || '',
                onChange,
              }),
            ),
          ),
          h(
            'div',
            { className: 'model-casting__preview' },
            h(
              'p',
              null,
              selectedLabels.length
                ? `Выбрано: ${selectedLabels.join(', ')}`
                : 'Параметры модельного кастинга пока не выбраны.',
            ),
            englishPrompt ? h('p', null, `Английский фрагмент для prompt: ${englishPrompt}`) : null,
          ),
          h(
            'p',
            { className: 'model-casting__hint' },
            'Если загружено референс-фото, эти настройки заменят модельную внешность из референса, но сохранят свет, одежду, камеру и атмосферу.',
          ),
          h(
            'button',
            { className: 'model-casting__rebuild', type: 'button', onClick: onRebuild },
            Icon(Sparkles),
            'Пересобрать prompt с выбранной моделью',
          ),
          h(
            'button',
            { className: 'model-casting__reset', type: 'button', onClick: onReset },
            Icon(RefreshCw),
            'Сбросить модельный кастинг',
          ),
        )
      : null,
  );
}

function VoiceTextareaField({ field, label, value, onChange, onVoice, isListening, status, rows = 3 }) {
  return h(
    'div',
    { className: 'field voice-field' },
    h('span', null, label),
    h(
      'div',
      { className: 'voice-field__control' },
      h('textarea', {
        'aria-label': label,
        'data-focus-id': `prompt-${field}`,
        value,
        onChange,
        rows,
      }),
      h(
        'button',
        {
          className: isListening ? 'voice-button voice-button--active' : 'voice-button',
          type: 'button',
          title: isListening ? 'Остановить голосовой ввод' : `Голосовой ввод: ${label}`,
          'aria-label': isListening ? 'Остановить голосовой ввод' : `Голосовой ввод: ${label}`,
          onClick: onVoice,
        },
        Icon(Mic),
      ),
    ),
    status ? h('p', { className: 'voice-status' }, status) : null,
  );
}

function TagGroup({ group, selectedTags, onToggle }) {
  const [isOpen, setIsOpen] = useState(false);
  const groupTitle = tagGroupNameLabels[group.name] || group.name;
  const selectedCount = group.tags.filter((tag) => selectedTags.includes(tag)).length;

  return h(
    'section',
    { className: isOpen ? 'tag-group tag-group--open' : 'tag-group' },
    h(
      'button',
      {
        className: 'tag-group__trigger',
        type: 'button',
        'aria-expanded': String(isOpen),
        onClick: () => setIsOpen((current) => !current),
      },
      h('span', { className: 'tag-group__title' }, Icon(Tags), h('span', null, groupTitle)),
      h(
        'span',
        { className: 'tag-group__meta' },
        selectedCount ? `${selectedCount} выбрано` : `${group.tags.length} вариантов`,
        Icon(ChevronDown, { className: 'tag-group__chevron' }),
      ),
    ),
    isOpen
      ? h(
          'div',
          { className: 'tag-cloud' },
          group.tags.map((tag) =>
            h(
              'button',
              {
                key: tag,
                type: 'button',
                className: selectedTags.includes(tag) ? 'tag-chip tag-chip--active' : 'tag-chip',
                onClick: () => onToggle(tag),
              },
              getTagLabel(tag),
            ),
          ),
        )
      : null,
  );
}

function ReferencePanel({
  referenceImage,
  referenceStatus,
  referenceInsertSettings,
  onUpload,
  onApply,
  onClear,
  onInsertSettingsChange,
}) {
  const layers = normalizeReferenceObject(referenceImage?.referenceLayers);
  const layerRows = [
    ['Одежда', layers.wardrobe],
    ['Материалы', layers.materials],
    ['Свет', layers.lighting],
    ['Камера', layers.camera],
    ['Локация', layers.location],
    ['Палитра', layers.colorPalette],
    ['Атмосфера', layers.atmosphere],
    ['Реализм', layers.realismDetails],
  ].filter(([, value]) => clean(value));

  return h(
    'section',
    { className: 'reference-panel', 'aria-label': 'Референсное фото' },
    h(
      'div',
      { className: 'reference-panel__top' },
      h(
        'div',
        null,
        h('h2', null, 'Транскрибатор фото'),
        h(
          'p',
          null,
          'После анализа фото описание автоматически добавляется в prompt. Внешность модели можно изменить ниже в блоке «Модельный кастинг».',
        ),
      ),
      h('div', { className: 'reference-panel__icon', 'aria-hidden': 'true' }, Icon(Palette)),
    ),
    h(
      'div',
      { className: 'reference-settings' },
      h(
        'label',
        { className: 'reference-toggle' },
        h('input', {
          type: 'checkbox',
          checked: referenceInsertSettings.autoInsertAfterAnalysis,
          onChange: (event) => onInsertSettingsChange('autoInsertAfterAnalysis', event.target.checked),
        }),
        h('span', null, 'Автоматически вставлять транскрибацию в prompt'),
      ),
      h(
        Field,
        { label: 'Режим вставки' },
        h(
          'select',
          {
            value: referenceInsertSettings.insertMode,
            onChange: (event) => onInsertSettingsChange('insertMode', event.target.value),
          },
          referenceInsertModes.map((mode) =>
            h('option', { key: mode.value, value: mode.value, selected: mode.value === referenceInsertSettings.insertMode }, mode.labelRu),
          ),
        ),
      ),
    ),
    h(
      'label',
      { className: 'reference-upload' },
      Icon(ImagePlus),
      'Загрузить фото',
      h('input', { type: 'file', accept: 'image/*', onChange: onUpload }),
    ),
    referenceStatus ? h('p', { className: 'reference-status' }, referenceStatus) : null,
    referenceImage
      ? h(
          'div',
          { className: 'reference-result' },
          h('img', {
            className: 'reference-preview',
            src: referenceImage.url,
            alt: `Референс ${referenceImage.name}`,
          }),
          h(
            'div',
            { className: 'swatch-row', 'aria-label': 'Доминирующая палитра' },
            referenceImage.palette.map((color) =>
              h('span', {
                key: color,
                className: 'swatch',
                style: { backgroundColor: color },
                title: color,
              }),
            ),
          ),
          h(
            'div',
            { className: 'reference-metrics' },
            h('span', null, `Ярк. ${referenceImage.metrics.brightness}`),
            h('span', null, `Контр. ${referenceImage.metrics.contrast}`),
            h('span', null, `Нас. ${referenceImage.metrics.saturation}`),
            h('span', null, `Темп. ${referenceImage.metrics.warmth}`),
          ),
          h('textarea', {
            className: 'reference-transcription',
            value: referenceImage.transcription,
            readOnly: true,
            rows: 5,
          }),
          h(
            'div',
            { className: 'reference-transcriber' },
            h('h3', null, 'EN prompt транскрибации'),
            h('textarea', {
              className: 'reference-transcription reference-transcription--full',
              value: referenceImage.referencePromptFullEn || referenceImage.promptFragmentEn || referenceImage.referencePrompt,
              readOnly: true,
              rows: 7,
            }),
          ),
          layerRows.length
            ? h(
                'div',
                { className: 'reference-layers' },
                h('h3', null, 'Слои, снятые с фото'),
                layerRows.map(([label, value]) =>
                  h(
                    'div',
                    { key: label, className: 'reference-layer-row' },
                    h('span', null, label),
                    h('p', null, value),
                  ),
                ),
              )
            : null,
          h(
            'div',
            { className: 'reference-actions' },
            h(
              'button',
              { type: 'button', className: 'reference-apply', onClick: onApply },
              Icon(CheckCircle),
              'Пересобрать prompt из транскрибации',
            ),
            h(IconButton, { label: 'Очистить фото', onClick: onClear }, Icon(Trash2)),
          ),
        )
      : null,
  );
}

function EditingDirectorSelectField({ field, value, onChange }) {
  const options = editingDirectorOptions[field] || [];

  return h(
    Field,
    { label: editingDirectorFieldLabels[field] || field },
    h(
      'select',
      { value, onChange: (event) => onChange(field, event.target.value) },
      h('option', { value: '', selected: !value }, 'Не выбрано'),
      options.map((option) =>
        h(
          'option',
          {
            key: option.value,
            value: option.value,
            selected: option.value === value,
          },
          option.labelRu,
        ),
      ),
    ),
  );
}

function StoryboardDirectorPanel({ editingDirector, storyboardFrames, storyboardPrompt, onChange, onBuild }) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const selectedLabels = buildEditingDirectorSelectedLabels(editingDirector);
  const previewLines = buildStoryboardPreviewLines(storyboardFrames);

  async function copyStoryboardPrompt() {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(storyboardPrompt);
    } else {
      const helper = document.createElement('textarea');
      helper.value = storyboardPrompt;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      document.execCommand('copy');
      document.body.removeChild(helper);
    }

    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  return h(
    'section',
    { className: 'storyboard-panel' },
    h(
      'div',
      { className: 'storyboard-panel__top' },
      h(
        'div',
        null,
        h('h2', null, 'Раскадровка 9 кадров'),
        h('p', null, 'Собери серию как режиссёр монтажа: планы, ритм, фокусные и финальный кадр.'),
      ),
      h('div', { className: 'storyboard-panel__badge' }, '9 кадров'),
    ),
    h(
      'section',
      { className: isOpen ? 'editing-director editing-director--open' : 'editing-director' },
      h(
        'button',
        {
          className: 'editing-director__trigger',
          type: 'button',
          'aria-expanded': String(isOpen),
          onClick: () => setIsOpen((current) => !current),
        },
        h(
          'span',
          { className: 'editing-director__heading' },
          h('strong', null, 'Режиссёр монтажа'),
          h('span', null, selectedLabels.length ? `${selectedLabels.length} параметров выбрано` : 'Настрой монтажную логику серии'),
        ),
        h(
          'span',
          { className: 'editing-director__toggle' },
          isOpen ? 'Скрыть настройки' : 'Открыть настройки',
          Icon(ChevronDown, { className: 'editing-director__chevron' }),
        ),
      ),
      isOpen
        ? h(
            'div',
            { className: 'editing-director__body' },
            h(
              'div',
              { className: 'editing-director__grid' },
              Object.keys(editingDirectorFieldLabels).map((field) =>
                h(EditingDirectorSelectField, {
                  key: field,
                  field,
                  value: editingDirector[field] || '',
                  onChange,
                }),
              ),
            ),
            h(
              'p',
              { className: 'editing-director__hint' },
              selectedLabels.length
                ? `Выбрано: ${selectedLabels.join(', ')}`
                : 'Выбери режиссёрскую задачу, потом нажми кнопку сборки. Настройки не применяются без подтверждения.',
            ),
            h(
              'button',
              { className: 'editing-director__build', type: 'button', onClick: onBuild },
              Icon(Clapperboard),
              'Собрать раскадровку как режиссёр',
            ),
          )
        : null,
    ),
    h(
      'div',
      { className: 'storyboard-panel__preview' },
      h('h3', null, 'Режиссёрская структура серии:'),
      previewLines.length
        ? h(
            'ol',
            null,
            previewLines.map((line) => h('li', { key: line }, line.replace(/^\d+\.\s*/u, ''))),
          )
        : h('p', null, 'Раскадровка пока не собрана. Открой «Режиссёр монтажа» и нажми кнопку сборки.'),
    ),
    h(
      'div',
      { className: 'storyboard-panel__prompts' },
      h(
        'div',
        { className: 'storyboard-panel__prompts-top' },
        h('h3', null, 'EN prompts для 9 кадров'),
        h(IconButton, { label: 'Скопировать раскадровку', onClick: copyStoryboardPrompt }, Icon(Copy)),
      ),
      h('textarea', {
        className: 'storyboard-panel__textarea',
        value: storyboardPrompt,
        readOnly: true,
        rows: 12,
      }),
      h('span', { className: `copy-state ${copied ? 'copy-state--visible' : ''}` }, 'Скопировано'),
    ),
  );
}

function App() {
  const storedAppState = useMemo(() => readStoredAppState(), []);
  const [form, setForm] = useState(storedAppState.form);
  const [submittedForm, setSubmittedForm] = useState(storedAppState.submittedForm);
  const [settingsLocked, setSettingsLocked] = useState(storedAppState.settingsLocked);
  const [modelCasting, setModelCasting] = useState(storedAppState.modelCasting);
  const [modelCastingUsed, setModelCastingUsed] = useState(storedAppState.modelCastingUsed);
  const [isModelCastingOpen, setIsModelCastingOpen] = useState(false);
  const [editingDirector, setEditingDirector] = useState(storedAppState.editingDirector);
  const [storyboardFrames, setStoryboardFrames] = useState(storedAppState.storyboardFrames);
  const [referenceInsertSettings, setReferenceInsertSettings] = useState(storedAppState.referenceInsertSettings);
  const [referenceImage, setReferenceImage] = useState(null);
  const [referenceStatus, setReferenceStatus] = useState('');
  const [voiceState, setVoiceState] = useState({ activeField: '', messageField: '', message: '' });
  const [codexPackageCopied, setCodexPackageCopied] = useState(false);
  const prompts = useMemo(
    () => buildPrompts(submittedForm, modelCasting, modelCastingUsed, editingDirector, storyboardFrames),
    [submittedForm, modelCasting, modelCastingUsed, editingDirector, storyboardFrames],
  );

  function commitGeneratedForm(nextForm) {
    const normalizedForm = normalizeForm(nextForm);

    setForm(normalizedForm);
    setSubmittedForm(normalizedForm);
    persistAppState({
      form: normalizedForm,
      submittedForm: normalizedForm,
      settingsLocked,
    });
  }

  function commitSubmittedForm(nextSubmittedForm) {
    const normalizedSubmittedForm = normalizeForm(nextSubmittedForm);

    setSubmittedForm(normalizedSubmittedForm);
    persistAppState({
      form,
      submittedForm: normalizedSubmittedForm,
      settingsLocked,
    });
  }

  async function copyCodexImagePackage() {
    const currentPrompts = buildPrompts(normalizeForm(form), modelCasting, modelCastingUsed, editingDirector, storyboardFrames);
    const codexRequest = buildCodexImageTestRequest({
      enPrompt: currentPrompts.enPrompt,
      negativePrompt: currentPrompts.negativePrompt,
      format: getRussianOptionLabel(form.format),
    });

    await copyToClipboard(codexRequest);
    setSubmittedForm(normalizeForm(form));
    setCodexPackageCopied(true);
    window.setTimeout(() => setCodexPackageCopied(false), 1600);
  }

  function updateReferenceInsertSettings(field, value) {
    const nextReferenceInsertSettings = normalizeReferenceInsertSettings({
      ...referenceInsertSettings,
      [field]: value,
    });

    setReferenceInsertSettings(nextReferenceInsertSettings);
    persistAppState({
      form,
      submittedForm,
      settingsLocked,
      modelCasting,
      modelCastingUsed,
      editingDirector,
      storyboardFrames,
      referenceInsertSettings: nextReferenceInsertSettings,
    });
  }

  function buildReferenceFormPatch(analysis, baseForm = form) {
    return {
      ...baseForm,
      lighting: analysis.lighting,
      colorPalette: analysis.colorPalette,
      atmosphere: analysis.atmosphere,
      referenceNote: analysis.referencePrompt,
      referencePromptFullEn: analysis.referencePromptFullEn || analysis.promptFragmentEn || analysis.referencePrompt,
      referenceLayers: analysis.referenceLayers || {},
      referenceAnalysisRu: analysis.analysisRu || analysis.structuredAnalysis || {},
      referenceNegativeAdditions: analysis.negativePromptAdditions || '',
      referenceAutoInserted: true,
      referenceInsertMode: referenceInsertSettings.insertMode,
      tags: [...new Set([...(baseForm.tags || []), ...analysis.styleTags])],
    };
  }

  function updateField(field, value) {
    setForm((current) => {
      const nextForm = normalizeForm({ ...current, [field]: value });

      setSubmittedForm(nextForm);
      persistAppState({
        form: nextForm,
        submittedForm: nextForm,
        settingsLocked,
      });

      return nextForm;
    });
  }

  function toggleModelCastingPanel() {
    const nextIsOpen = !isModelCastingOpen;

    setIsModelCastingOpen(nextIsOpen);

    if (nextIsOpen && !modelCastingUsed) {
      setModelCastingUsed(true);
      persistAppState({
        form,
        submittedForm,
        settingsLocked,
        modelCasting,
        modelCastingUsed: true,
      });
    }
  }

  function updateModelCasting(field, value) {
    const nextModelCasting = normalizeModelCasting({ ...modelCasting, [field]: value });

    setModelCasting(nextModelCasting);
    setModelCastingUsed(true);
    persistAppState({
      form,
      submittedForm,
      settingsLocked,
      modelCasting: nextModelCasting,
      modelCastingUsed: true,
    });
  }

  function rebuildWithSelectedModel() {
    setModelCastingUsed(true);
    setSubmittedForm(normalizeForm(form));
    persistAppState({
      form,
      submittedForm: form,
      settingsLocked,
      modelCasting,
      modelCastingUsed: true,
      editingDirector,
      storyboardFrames,
      referenceInsertSettings,
    });
    setReferenceStatus(
      form.referenceAutoInserted
        ? 'Prompt пересобран: референс сохранён как базовый слой, модельная внешность заменяется кастингом.'
        : 'Prompt пересобран с выбранным модельным кастингом.',
    );
  }

  function resetModelCasting() {
    setModelCasting(initialModelCasting);
    setModelCastingUsed(false);
    persistAppState({
      form,
      submittedForm,
      settingsLocked,
      modelCasting: initialModelCasting,
      modelCastingUsed: false,
    });
  }

  function updateEditingDirector(field, value) {
    const nextEditingDirector = normalizeEditingDirector({
      ...editingDirector,
      [field]: value,
      enabled: false,
    });

    setEditingDirector(nextEditingDirector);
    setStoryboardFrames([]);
    persistAppState({
      form,
      submittedForm,
      settingsLocked,
      modelCasting,
      modelCastingUsed,
      editingDirector: nextEditingDirector,
      storyboardFrames: [],
    });
  }

  function buildEditingDirectorStoryboard() {
    const nextEditingDirector = normalizeEditingDirector({
      ...editingDirector,
      enabled: true,
    });
    const nextStoryboardFrames = applyEditingDirectorToNineFrames(nextEditingDirector);

    setEditingDirector(nextEditingDirector);
    setStoryboardFrames(nextStoryboardFrames);
    persistAppState({
      form,
      submittedForm,
      settingsLocked,
      modelCasting,
      modelCastingUsed,
      editingDirector: nextEditingDirector,
      storyboardFrames: nextStoryboardFrames,
    });
  }

  function stopVoiceInput(field, message = 'Голосовой ввод остановлен.') {
    if (activeVoiceRecognition) {
      const recognition = activeVoiceRecognition;
      activeVoiceRecognition = null;
      recognition.onend = null;
      try {
        recognition.stop();
      } catch {
        // Some browsers throw if recognition has already ended.
      }
    }

    setVoiceState({ activeField: '', messageField: field, message });
  }

  function toggleVoiceInput(field, label) {
    if (voiceState.activeField === field) {
      stopVoiceInput(field);
      return;
    }

    const Recognition = getSpeechRecognitionConstructor();
    if (!Recognition) {
      setVoiceState({
        activeField: '',
        messageField: field,
        message: 'Голосовой ввод не поддерживается этим браузером. Можно использовать диктовку клавиатуры телефона.',
      });
      return;
    }

    if (activeVoiceRecognition) {
      try {
        activeVoiceRecognition.stop();
      } catch {
        // Some browsers throw if recognition has already ended.
      }
      activeVoiceRecognition = null;
    }

    const recognition = new Recognition();
    let hasResult = false;

    activeVoiceRecognition = recognition;
    recognition.lang = 'ru-RU';
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript || '')
        .join(' ');

      if (!clean(transcript)) {
        return;
      }

      hasResult = true;
      setForm((current) => {
        const nextForm = normalizeForm({
          ...current,
          [field]: mergeVoiceText(current[field], transcript),
        });

        setSubmittedForm(nextForm);
        persistAppState({
          form: nextForm,
          submittedForm: nextForm,
          settingsLocked,
        });

        return nextForm;
      });
      setVoiceState({ activeField: '', messageField: field, message: 'Добавлено голосом.' });
    };

    recognition.onerror = (event) => {
      activeVoiceRecognition = null;
      setVoiceState({
        activeField: '',
        messageField: field,
        message:
          event.error === 'not-allowed'
            ? 'Нет доступа к микрофону. Разреши микрофон в браузере.'
            : 'Не удалось распознать речь. Попробуй еще раз.',
      });
    };

    recognition.onend = () => {
      if (activeVoiceRecognition === recognition) {
        activeVoiceRecognition = null;
      }

      setVoiceState((current) =>
        current.activeField === field
          ? {
              activeField: '',
              messageField: field,
              message: hasResult ? 'Добавлено голосом.' : 'Голосовой ввод завершен.',
            }
          : current,
      );
    };

    try {
      recognition.start();
      setVoiceState({
        activeField: field,
        messageField: field,
        message: `Слушаю: ${label.toLowerCase()}...`,
      });
    } catch {
      activeVoiceRecognition = null;
      setVoiceState({
        activeField: '',
        messageField: field,
        message: 'Голосовой ввод уже запущен. Останови и попробуй снова.',
      });
    }
  }

  function toggleSettingsLock() {
    const nextSettingsLocked = !settingsLocked;

    setSettingsLocked(nextSettingsLocked);
    persistAppState({
      form,
      submittedForm,
      settingsLocked: nextSettingsLocked,
    });
  }

  function applyPreset(values) {
    const presetForm = normalizeForm({ ...initialForm, ...values, referenceNote: '' });
    const nextForm = mergeWithLockedStyle(form, presetForm, settingsLocked);

    commitGeneratedForm(nextForm);
  }

  function toggleTag(tag) {
    setForm((current) => {
      const tags = current.tags.includes(tag)
        ? current.tags.filter((item) => item !== tag)
        : [...current.tags, tag];
      const nextForm = normalizeForm({ ...current, tags });

      setSubmittedForm(nextForm);
      persistAppState({
        form: nextForm,
        submittedForm: nextForm,
        settingsLocked,
      });

      return nextForm;
    });
  }

  function randomizeFromLegacy() {
    const generatedTags = [
      ...sampleMany(randomPools.legacyVisuals, 2),
      ...sampleMany(randomPools.legacyStyles, 3),
      ...sampleMany(randomPools.legacyQualities, 2),
      ...sampleMany(tagGroups[0].tags, 3),
    ];
    const generatedForm = normalizeForm({
      theme: `${sample(randomPools.settings)}, ${sample(randomPools.legacyVisuals)} atmosphere`,
      character: `${sample(randomPools.characterAdjectives)} ${sample(randomPools.characters)}`,
      style: sample(randomPools.legacyStyles),
      camera: sample(cameraOptions),
      shotType: sample(randomPools.shotTypes),
      lighting: sample(randomPools.lighting),
      cameraProfile: sample(randomPools.cameraProfiles),
      colorPalette: sample(randomPools.colorPalettes),
      sceneState: sample(randomPools.sceneStates),
      viewerRole: sample(randomPools.viewerRoles),
      lens: sample(randomPools.lenses),
      atmosphere: sample(randomPools.atmospheres),
      mood: sample(moodOptions),
      format: sample(formatOptions),
      referenceNote: '',
      tags: [...new Set(generatedTags)],
    });
    const nextForm = mergeWithLockedStyle(form, generatedForm, settingsLocked);

    commitGeneratedForm(nextForm);
  }

  function resetForm() {
    const nextForm = mergeWithLockedStyle(form, initialForm, settingsLocked);

    commitGeneratedForm(nextForm);
  }

  async function handleReferenceUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) {
      return;
    }

    setReferenceStatus('Анализирую фото...');

    try {
      if (referenceImage?.url) {
        URL.revokeObjectURL(referenceImage.url);
      }

      const analysis = await analyzeReferenceFile(file);
      const nextReferenceImage = {
        ...analysis,
        autoInserted: referenceInsertSettings.autoInsertAfterAnalysis,
      };

      setReferenceImage(nextReferenceImage);

      if (referenceInsertSettings.autoInsertAfterAnalysis) {
        const nextForm = buildReferenceFormPatch(nextReferenceImage);
        commitGeneratedForm(nextForm);
        setReferenceStatus('Готово: транскрибация фото автоматически добавлена в prompt как базовый слой.');
      } else {
        setReferenceStatus('Готово: транскрибация снята. Нажми «Пересобрать prompt из транскрибации», чтобы вставить её.');
      }
    } catch (error) {
      setReferenceStatus(error.message || 'Не удалось прочитать фото.');
    }
  }

  function applyReferenceStyle() {
    if (!referenceImage) {
      return;
    }

    const nextForm = buildReferenceFormPatch({
      ...referenceImage,
      autoInserted: true,
    });

    commitGeneratedForm(nextForm);
    setReferenceImage((current) => (current ? { ...current, autoInserted: true } : current));
    setReferenceStatus('Транскрибация применена: референс участвует в итоговом prompt как базовый слой.');
  }

  function clearReference() {
    if (referenceImage?.url) {
      URL.revokeObjectURL(referenceImage.url);
    }

    setReferenceImage(null);
    const nextForm = normalizeForm({
      ...form,
      referenceNote: '',
      referencePromptFullEn: '',
      referenceLayers: {},
      referenceAnalysisRu: {},
      referenceNegativeAdditions: '',
      referenceAutoInserted: false,
    });

    commitGeneratedForm(nextForm);
    setReferenceStatus('Референс очищен из prompt.');
  }

  return h(
    'main',
    { className: 'app-shell' },
    h(
      'section',
      { className: 'workspace' },
      h(
        'aside',
        { className: 'control-panel', 'aria-label': 'Настройки промпта' },
        h(
          'div',
          { className: 'brand-row' },
          h('div', { className: 'brand-mark', 'aria-hidden': 'true' }, Icon(Wand2, { size: 22 })),
          h('div', null, h('h1', null, 'Студия видеопромптов'), h('p', null, 'EN / RU / негативный / анимация')),
        ),
        h(
          'div',
          { className: 'preset-row', 'aria-label': 'Пресеты' },
          presets.map((preset) =>
            h(
              'button',
              { key: preset.name, type: 'button', onClick: () => applyPreset(preset.values) },
              presetNameLabels[preset.name] || preset.name,
            ),
          ),
        ),
        h(SettingsLock, {
          checked: settingsLocked,
          onToggle: toggleSettingsLock,
        }),
        h(ReferencePanel, {
          referenceImage,
          referenceStatus,
          referenceInsertSettings,
          onUpload: handleReferenceUpload,
          onApply: applyReferenceStyle,
          onClear: clearReference,
          onInsertSettingsChange: updateReferenceInsertSettings,
        }),
        h(
          'div',
          { className: 'form-grid' },
          h(VoiceTextareaField, {
            field: 'theme',
            label: 'Тема',
            value: form.theme,
            onChange: (event) => updateField('theme', event.target.value),
            onVoice: () => toggleVoiceInput('theme', 'Тема'),
            isListening: voiceState.activeField === 'theme',
            status: voiceState.messageField === 'theme' ? voiceState.message : '',
            rows: 3,
          }),
          h(VoiceTextareaField, {
            field: 'character',
            label: 'Персонаж',
            value: form.character,
            onChange: (event) => updateField('character', event.target.value),
            onVoice: () => toggleVoiceInput('character', 'Персонаж'),
            isListening: voiceState.activeField === 'character',
            status: voiceState.messageField === 'character' ? voiceState.message : '',
            rows: 3,
          }),
          h(ModelCastingPanel, {
            modelCasting,
            isOpen: isModelCastingOpen,
            onToggle: toggleModelCastingPanel,
            onChange: updateModelCasting,
            onReset: resetModelCasting,
            onRebuild: rebuildWithSelectedModel,
          }),
          h(SelectField, {
            label: 'Стиль',
            value: form.style,
            options: styleOptions,
            onChange: (value) => updateField('style', value),
          }),
          h(SelectField, {
            label: 'Движение камеры',
            value: form.camera,
            options: cameraOptions,
            onChange: (value) => updateField('camera', value),
          }),
          h(SelectField, {
            label: 'План / ракурс',
            value: form.shotType,
            options: shotTypeOptions,
            onChange: (value) => updateField('shotType', value),
          }),
          h(SelectField, {
            label: 'Свет',
            value: form.lighting,
            options: lightingOptions,
            onChange: (value) => updateField('lighting', value),
          }),
          h(SelectField, {
            label: 'Тип камеры / пленка',
            value: form.cameraProfile,
            options: cameraProfileOptions,
            onChange: (value) => updateField('cameraProfile', value),
          }),
          h(SelectField, {
            label: 'Объектив',
            value: form.lens,
            options: lensOptions,
            onChange: (value) => updateField('lens', value),
          }),
          h(SelectField, {
            label: 'Палитра',
            value: form.colorPalette,
            options: colorPaletteOptions,
            onChange: (value) => updateField('colorPalette', value),
          }),
          h(SelectField, {
            label: 'Состояние сцены',
            value: form.sceneState,
            options: sceneStateOptions,
            onChange: (value) => updateField('sceneState', value),
          }),
          h(SelectField, {
            label: 'Роль зрителя',
            value: form.viewerRole,
            options: viewerRoleOptions,
            onChange: (value) => updateField('viewerRole', value),
          }),
          h(SelectField, {
            label: 'Атмосфера',
            value: form.atmosphere,
            options: atmosphereOptions,
            onChange: (value) => updateField('atmosphere', value),
          }),
          h(SelectField, {
            label: 'Настроение',
            value: form.mood,
            options: moodOptions,
            onChange: (value) => updateField('mood', value),
          }),
          h(SelectField, {
            label: 'Формат',
            value: form.format,
            options: formatOptions,
            onChange: (value) => updateField('format', value),
          }),
        ),
        h(
          'div',
          { className: 'selected-tags' },
          h(
            'span',
            {
              key: 'current-format',
              className: 'selected-tags__format',
              title: `Текущий формат: ${getRussianOptionLabel(form.format)}`,
            },
            `Формат: ${getRussianOptionLabel(form.format)}`,
          ),
          form.tags.map((tag) => h('span', { key: tag, title: tag }, getTagLabel(tag))),
        ),
        h(
          'div',
          { className: 'action-row' },
          h(
            'button',
            { className: 'primary-action', type: 'button', onClick: () => commitSubmittedForm({ ...form }) },
            Icon(Sparkles),
            'Сгенерировать',
          ),
          h(
            'button',
            { className: 'codex-action', type: 'button', onClick: copyCodexImagePackage },
            Icon(ImagePlus),
            'Картинка через Codex',
          ),
          h('span', { className: `inline-copy-state ${codexPackageCopied ? 'inline-copy-state--visible' : ''}` }, 'Пакет скопирован'),
          h(IconButton, { label: 'Случайный промпт', onClick: randomizeFromLegacy }, Icon(Shuffle)),
          h(IconButton, { label: 'Сбросить', onClick: resetForm }, Icon(RefreshCw)),
        ),
      ),
      h(
        'section',
        { className: 'result-panel', 'aria-label': 'Результаты' },
        h(StoryboardDirectorPanel, {
          editingDirector,
          storyboardFrames,
          storyboardPrompt: prompts.storyboardPrompt,
          onChange: updateEditingDirector,
          onBuild: buildEditingDirectorStoryboard,
        }),
        h(
          'div',
          { className: 'tag-panel' },
          tagGroups.map((group) =>
            h(TagGroup, {
              key: group.name,
              group,
              selectedTags: form.tags,
              onToggle: toggleTag,
            }),
          ),
        ),
        h(PromptLayersPanel, {
          layers: prompts.promptLayers,
          logicPreview: prompts.logicPreview,
        }),
        h(CodexImageTestCard, {
          prompts,
          format: getRussianOptionLabel(form.format),
        }),
        h(OutputCard, { title: 'EN промпт', icon: Icon(Languages), value: prompts.enPrompt }),
        h(OutputCard, { title: 'RU промпт', icon: Icon(Film), value: prompts.ruPrompt }),
        h(OutputCard, { title: 'Негативный промпт', icon: Icon(Aperture), value: prompts.negativePrompt }),
        h(OutputCard, { title: 'Промпт анимации', icon: Icon(Clapperboard), value: prompts.animationPrompt }),
      ),
    ),
  );
}

createRoot(document.getElementById('root')).render(h(App));
