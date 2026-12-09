
/* Pure functions for the internship board */
(function (root) {
  'use strict';

  /** Lower-case and trim. null or undefined become "". */
  function normalise(text) {
    return String(text ?? '').trim().toLowerCase();
  }

  /** Search title, domain and skills. */
  function matchesQuery(item, query) {
    const search = normalise(query);

    if (!search) {
      return true;
    }

    const title = normalise(item.title);
    const domain = normalise(item.domain);

    const skills = Array.isArray(item.skills)
      ? item.skills.map(normalise).join(' ')
      : normalise(item.skills);

    return (
      title.includes(search) ||
      domain.includes(search) ||
      skills.includes(search)
    );
  }

  /**
   * Filter by query, domain and mode.
   * Returns a new array.
   */
  function filterInternships(list, filters = {}) {
    const query = normalise(filters.query);
    const domain = normalise(filters.domain);
    const mode = normalise(filters.mode);

    return list.filter(function (item) {
      const matchesSearch = matchesQuery(item, query);

      const matchesDomain =
        !domain ||
        domain === 'all' ||
        normalise(item.domain) === domain;

      const matchesMode =
        !mode ||
        mode === 'all' ||
        normalise(item.mode) === mode;

      return matchesSearch && matchesDomain && matchesMode;
    });
  }

  /** Return sorted unique values of a key. */
  function uniqueValues(list, key) {
    const values = list
      .map(function (item) {
        return item[key];
      })
      .filter(function (value) {
        return value !== null &&
               value !== undefined &&
               String(value).trim() !== '';
      });

    return [...new Set(values)].sort(function (a, b) {
      return String(a).localeCompare(String(b));
    });
  }

  /** Return internship count label. */
  function countLabel(n) {
    return n + (n === 1 ? ' internship' : ' internships');
  }

  const api = {
    normalise,
    matchesQuery,
    filterInternships,
    uniqueValues,
    countLabel
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.Board = api;
  }

})(this);
