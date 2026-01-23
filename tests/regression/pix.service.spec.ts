describe("BUG - ISPB comparison", () => {
  it("should return undefined when ISPB formats differ", () => {
    const cache = [{ ispb: "12345678", name: "Banco Teste" }];

    const ispbParam = "012345678";

    const participant = cache.find((p) => p.ispb === ispbParam);

    expect(participant).toBeUndefined();
  });
});
