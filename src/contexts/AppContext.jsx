import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

var KEY = 'et-v2';

var DEFAULTS = {
  books: [
    { id: 'personal', name: 'Personal', color: '#0A84FF', iconId: 'user', createdAt: new Date().toISOString() },
    { id: 'business', name: 'Business', color: '#30D158', iconId: 'briefcase', createdAt: new Date().toISOString() },
  ],
  transactions: [],
  activeBookId: 'personal',
  settings: { currency: '₹', theme: 'dark' },
};

function load() {
  try {
    var s = localStorage.getItem(KEY);
    if (!s) return DEFAULTS;
    var parsed = JSON.parse(s);
    // Ensure settings has theme
    if (!parsed.settings) parsed.settings = DEFAULTS.settings;
    if (!parsed.settings.theme) parsed.settings.theme = 'dark';
    return Object.assign({}, DEFAULTS, parsed);
  } catch (e) { return DEFAULTS; }
}

function save(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_TX': {
      var tx = Object.assign({ id: uuidv4(), createdAt: new Date().toISOString() }, action.payload);
      return Object.assign({}, state, { transactions: [tx].concat(state.transactions) });
    }
    case 'UPD_TX':
      return Object.assign({}, state, {
        transactions: state.transactions.map(function(t) {
          return t.id === action.payload.id ? Object.assign({}, t, action.payload) : t;
        })
      });
    case 'DEL_TX':
      return Object.assign({}, state, {
        transactions: state.transactions.filter(function(t) { return t.id !== action.payload; })
      });
    case 'ADD_BOOK': {
      var book = Object.assign({ id: uuidv4(), createdAt: new Date().toISOString() }, action.payload);
      return Object.assign({}, state, { books: state.books.concat([book]), activeBookId: book.id });
    }
    case 'UPD_BOOK':
      return Object.assign({}, state, {
        books: state.books.map(function(b) {
          return b.id === action.payload.id ? Object.assign({}, b, action.payload) : b;
        })
      });
    case 'DEL_BOOK': {
      var books = state.books.filter(function(b) { return b.id !== action.payload; });
      var transactions = state.transactions.filter(function(t) { return t.bookId !== action.payload; });
      var activeBookId = state.activeBookId === action.payload ? (books[0] ? books[0].id : null) : state.activeBookId;
      return Object.assign({}, state, { books: books, transactions: transactions, activeBookId: activeBookId });
    }
    case 'SET_BOOK':
      return Object.assign({}, state, { activeBookId: action.payload });
    case 'SET_CURRENCY':
      return Object.assign({}, state, { settings: Object.assign({}, state.settings, { currency: action.payload }) });
    case 'SET_THEME':
      return Object.assign({}, state, { settings: Object.assign({}, state.settings, { theme: action.payload }) });
    default:
      return state;
  }
}

var Ctx = createContext(null);

export function AppProvider({ children }) {
  var result = useReducer(reducer, null, load);
  var state = result[0];
  var dispatch = result[1];

  useEffect(function() { save(state); }, [state]);

  // Apply theme to document
  useEffect(function() {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
  }, [state.settings.theme]);

  var addTx      = useCallback(function(d) { dispatch({ type: 'ADD_TX', payload: d }); }, []);
  var updTx      = useCallback(function(d) { dispatch({ type: 'UPD_TX', payload: d }); }, []);
  var delTx      = useCallback(function(id) { dispatch({ type: 'DEL_TX', payload: id }); }, []);
  var addBook    = useCallback(function(d) { dispatch({ type: 'ADD_BOOK', payload: d }); }, []);
  var updBook    = useCallback(function(d) { dispatch({ type: 'UPD_BOOK', payload: d }); }, []);
  var delBook    = useCallback(function(id) { dispatch({ type: 'DEL_BOOK', payload: id }); }, []);
  var setBook    = useCallback(function(id) { dispatch({ type: 'SET_BOOK', payload: id }); }, []);
  var setCurrency= useCallback(function(c) { dispatch({ type: 'SET_CURRENCY', payload: c }); }, []);
  var setTheme   = useCallback(function(t) { dispatch({ type: 'SET_THEME', payload: t }); }, []);

  var activeBook = state.books.find(function(b) { return b.id === state.activeBookId; }) || state.books[0];
  var bookTxs = state.transactions.filter(function(t) { return t.bookId === state.activeBookId; });

  return (
    <Ctx.Provider value={Object.assign({}, state, {
      activeBook: activeBook,
      bookTxs: bookTxs,
      addTx: addTx, updTx: updTx, delTx: delTx,
      addBook: addBook, updBook: updBook, delBook: delBook, setBook: setBook,
      setCurrency: setCurrency, setTheme: setTheme,
    })}>
      {children}
    </Ctx.Provider>
  );
}

export function useApp() {
  var c = useContext(Ctx);
  if (!c) throw new Error('useApp outside AppProvider');
  return c;
}
