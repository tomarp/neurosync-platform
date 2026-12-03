// Survey definitions: normalisation and answer validation (no DOM).

/** Return the response options of an item as [{value, label}], whatever its type. */
export function itemOptions(item) {
  if (item.type === "choice") {
    return item.options.map((o) => ({ value: String(o.value), label: o.label }));
  }
  if (item.type === "labelled_scale") {
    return item.labels.map((label, i) => ({ value: String(i + 1), label: `${i + 1}: ${label}` }));
  }
  if (item.type === "scale") {
    const out = [];
    for (let v = item.min; v <= item.max; v += 1) {
      let label = String(v);
      if (v === item.min && item.minLabel) label = `${v}: ${item.minLabel}`;
      if (v === item.max && item.maxLabel) label = `${v}: ${item.maxLabel}`;
      out.push({ value: String(v), label });
    }
    return out;
  }
  throw new Error(`Unknown survey item type "${item.type}" (item ${item.id})`);
}

/** All items of a survey, in order, each with its section title. */
export function surveyItems(survey) {
  return survey.sections.flatMap((section) =>
    section.items.map((item) => ({ ...item, section: section.title })));
}

/** Structural problems in a survey definition (empty list = valid). */
export function validateSurvey(survey) {
  const errors = [];
  if (!survey || !Array.isArray(survey.sections) || survey.sections.length === 0) {
    return ["survey has no sections"];
  }
  const seen = new Set();
  for (const item of surveyItems(survey)) {
    if (!item.id) errors.push("item without id");
    if (seen.has(item.id)) errors.push(`duplicate item id "${item.id}"`);
    seen.add(item.id);
    if (!item.text) errors.push(`item "${item.id}" has no text`);
    try {
      const options = itemOptions(item);
      if (options.length < 2) errors.push(`item "${item.id}" has fewer than two options`);
      const values = new Set(options.map((o) => o.value));
      if (values.size !== options.length) errors.push(`item "${item.id}" has duplicate option values`);
    } catch (e) {
      errors.push(e.message);
    }
  }
  return errors;
}

/** Item ids that still need an answer. */
export function missingAnswers(survey, answers) {
  return surveyItems(survey)
    .filter((item) => item.required !== false)
    .filter((item) => answers[item.id] === undefined || answers[item.id] === "")
    .map((item) => item.id);
}

/** Label of a stored answer value. */
export function answerLabel(item, value) {
  const match = itemOptions(item).find((o) => o.value === String(value));
  return match ? match.label : "";
}
