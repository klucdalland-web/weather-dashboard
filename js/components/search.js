export function initSearch({ form, input, onSubmit }) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const city = input.value.trim();
    if (!city) return;
    onSubmit(city);
  });
}

export function setSearchValue(input, city) {
  input.value = city;
}
