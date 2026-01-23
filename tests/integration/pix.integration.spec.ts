import { PixParticipantExternal } from "../../src/api/dto/participants-external.dto";

type PixServiceModule = typeof import("../../src/modules/pix/pix.service");
type BcbClientModule = typeof import("../../src/api/bcb.client");

const SERVICE_PATH = "../../src/modules/pix/pix.service";
const CLIENT_PATH = "../../src/api/bcb.client";

describe("Integration: PixService", () => {
  let pixService: PixServiceModule["pixService"];
  let bcbClient: BcbClientModule;
  let NotFoundErrorClass: typeof import("../../src/shared/errors/not-found.error").NotFoundError;

  const mockParticipants: PixParticipantExternal[] = [
    {
      ispb: "12345678",
      nome: "Banco A",
      nomeReduzido: "Bco A",
      cnpj: "123",
    },
    {
      ispb: "87654321",
      nome: "Banco B",
      nomeReduzido: "Bco B",
      cnpj: "123",
    },
  ];

  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();

    bcbClient = require(CLIENT_PATH);
    const serviceModule = require(SERVICE_PATH);
    pixService = serviceModule.pixService;

    const errorModule = require("../../src/shared/errors/not-found.error");
    NotFoundErrorClass = errorModule.NotFoundError;
  });

  it("should retrieve API participants when the cache is empty", async () => {
    const spy = jest
      .spyOn(bcbClient, "getPixParticipants")
      .mockResolvedValue(mockParticipants);

    const result = await pixService.findParticipantByISPB("12345678");

    expect(result.nome).toBe("Banco A");
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("should use the cache on the second call (avoiding a new HTTP request)", async () => {
    const spy = jest
      .spyOn(bcbClient, "getPixParticipants")
      .mockResolvedValue(mockParticipants);

    await pixService.findParticipantByISPB("12345678");

    const result = await pixService.findParticipantByISPB("87654321");

    expect(result.nome).toBe("Banco B");
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("should throw a NotFoundError if the participant does not exist in the list", async () => {
    jest
      .spyOn(bcbClient, "getPixParticipants")
      .mockResolvedValue(mockParticipants);

    await expect(pixService.findParticipantByISPB("99999999")).rejects.toThrow(
      NotFoundErrorClass,
    );
  });

  it("should normalize the ISPB (remove punctuation) before searching.", async () => {
    jest
      .spyOn(bcbClient, "getPixParticipants")
      .mockResolvedValue(mockParticipants);

    const result = await pixService.findParticipantByISPB("12.345.678");

    expect(result.ispb).toBe("12345678");
  });

  it("should NOT refresh the cache if TTL has not expired", async () => {
    jest.useFakeTimers();
    jest.spyOn(Date, "now").mockReturnValue(0);

    const spy = jest
      .spyOn(bcbClient, "getPixParticipants")
      .mockResolvedValue(mockParticipants);

    await pixService.findParticipantByISPB("12345678");

    // Avança o tempo, mas ainda dentro do TTL (ex: 1 minuto)
    jest.spyOn(Date, "now").mockReturnValue(60_000);

    await pixService.findParticipantByISPB("87654321");

    expect(spy).toHaveBeenCalledTimes(1);

    jest.useRealTimers();
  });

  it("should refresh the cache after TTL expiration", async () => {
    jest.useFakeTimers();
    jest.spyOn(Date, "now").mockReturnValue(0);

    const spy = jest
      .spyOn(bcbClient, "getPixParticipants")
      .mockResolvedValue(mockParticipants);

    await pixService.findParticipantByISPB("12345678");

    // Simula expiração do TTL (ex: 5 minutos + 1ms)
    jest.spyOn(Date, "now").mockReturnValue(5 * 60 * 1000 + 1);

    await pixService.findParticipantByISPB("12345678");

    expect(spy).toHaveBeenCalledTimes(2);

    jest.useRealTimers();
  });
});
