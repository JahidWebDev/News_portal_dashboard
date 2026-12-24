
const storeReducer = (state, action) => {
  switch (action.type) {
    case "LOGIN_SUCCESS":
      localStorage.setItem("token", action.payload.token);

      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
      };

    case "PROFILE_UPDATE": {
      const newToken = action.payload.token || state.token;

      if (action.payload.token) {
        localStorage.setItem("token", newToken);
      }

      return {
        ...state,
        user: {
          ...state.user,
          ...action.payload.user,
        },
        token: newToken,
      };
    }

    case "LOGOUT":
      localStorage.removeItem("token");

      return {
        ...state,
        user: null,
        token: "",
      };

    default:
      return state;
  }
};

export default storeReducer;
