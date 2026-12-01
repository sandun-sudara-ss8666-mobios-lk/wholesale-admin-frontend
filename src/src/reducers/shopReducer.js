const initialState = {
  id: null,
  name: '',
  address: '',
  contact: '',
  image: '',
  banner: '',
};

const shopReducer = (state = initialState, action) => {
  switch (action.type) {
      case 'UPDATE_SHOP_INFO':
          return {
              ...state,
              ...action.payload,
          };
      default:
          return state;
  }
};

export default shopReducer;
