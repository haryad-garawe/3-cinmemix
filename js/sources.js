"use strict";

(function () {

  const SOURCES = [
    {
      id: "beenar",
      name: "Beenar",
      domain: "beenar.net",
      homepage: "https://www.beenar.net/"
    },

    {
      id: "kurdcinama",
      name: "Kurdcinama",
      domain: "kurdcinama.com",
      homepage: "https://kurdcinama.com/"
    },

    {
      id: "kurdsubtitle",
      name: "Kurdsubtitle",
      domain: "kurdsubtitle.com",
      homepage: "https://kurdsubtitle.com/"
    }
  ];

  function searchSource(source, title) {

    const query = encodeURIComponent(
      "site:" + source.domain + " " + title
    );

    return {
      name: source.name,
      homepage: source.homepage,
      searchUrl: "https://www.google.com/search?q=" + query
    };

  }

  function getMovieSources(title) {

    return SOURCES.map(source =>
      searchSource(source, title)
    );

  }

  window.CINEMIXSources = {
    SOURCES,
    getMovieSources
  };

})();
