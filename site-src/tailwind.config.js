module.exports = {
  content: [__dirname + "/../site/*.{html,js}"],
  theme: { extend: {
    colors: { z: { ink: "#211714", cream: "#F8F1E3", sand: "#EBDEC6", red: "#D6195A" } },
    fontFamily: { sans: ['"Instrument Sans"', "Helvetica", "Arial", "sans-serif"], display: ['"Bricolage Grotesque"', '"Arial Black"', "sans-serif"] },
  } },
};
