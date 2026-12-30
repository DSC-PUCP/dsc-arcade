// why: size_t nunca es negativo: i >= 0 siempre se cumple y el bucle no termina. Usa int.

vector<int> nums = {1, 2, 3};
// recorrer al revés
for (size_t i = nums.size() - 1; i >= 0; i--) {  @@
  cout << nums[i] << endl;
}
