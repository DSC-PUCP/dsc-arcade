// why: n es una copia de cada elemento. Para modificar el vector: for (int& n : nums).

vector<int> nums = {1, 2, 3};
for (int n : nums) {  @@
  n *= 2;
}
cout << nums[0] << nums[1] << nums[2] << endl;
// esperado: 246
