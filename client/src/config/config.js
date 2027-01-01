const base_url = import.meta.env.PROD
  ? "https://infomailbd.com" // production API
  : "http://localhost:5000"; // local API

export { base_url };