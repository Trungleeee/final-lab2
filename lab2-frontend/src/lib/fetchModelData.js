const API = "http://localhost:8081";

function fetchModel(url) {
  const token = localStorage.getItem("token");

  return fetch(API + url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }).then(async (response) => {
    if (!response.ok) {
      throw new Error(await response.text());
    }

    return response.json();
  });
}

export default fetchModel;
