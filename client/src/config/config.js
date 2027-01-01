const base_url = import.meta.env.PROD
<<<<<<< HEAD
  ? "https://infomailbd.com"
  : "http://localhost:5000";

export { base_url };
=======
  ? "https://infomailbd.com" // production API
  : "http://localhost:5000"; // local API

export { base_url };
>>>>>>> 8e82091 (update)
