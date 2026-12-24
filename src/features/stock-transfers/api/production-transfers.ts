import type { StockTransfer } from './types'

/** Snapshot of the 32 stock transfers recorded in production. Static demo data, not loaded from an API. */
export const PRODUCTION_STOCK_TRANSFERS: StockTransfer[] = [
  {
    "id": "b947c4cf-00a4-4608-af24-6c281fd123b4",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "032938cc-49db-4a17-9633-6c1c196f1044",
      "name": "Jobandeep Singh S/O Narender Singh",
      "accountNumber": "CF-2026-031",
      "family": {
        "id": "98d699ce-36f0-4447-b8ce-aab1feb83174",
        "name": "Jobandeep Singh Family"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toFarmer": {
      "id": "7ca8adf2-7c3c-4467-b07f-336665888cce",
      "name": "GULBIR SINGH S/O JASBIR PAL SINGH",
      "accountNumber": "CF-2026-107",
      "family": {
        "id": "7edb534a-adb9-4ff0-9503-87244df21b3e",
        "name": "GULBIR SINGH S/O JASBIR PAL SINGH"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Gulbir Singh S/O Jasbir Pal Singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 19 (138 bags; register size 30-40 not in stock - split as per Gulbir planting: 100 bags 40-45 + 38 bags 35-40)",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:47:11.101515",
    "updatedAt": "2026-12-21T20:47:11.101515",
    "lines": [
      {
        "id": "a3cb77bd-67df-417b-884a-ef203f1b3e53",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "cccaaaa2-e7e3-4c19-a457-c676fc4ce353",
          "name": "35-40"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 38
      },
      {
        "id": "ce27b37c-9e98-4b5a-a5b0-2e9ac69dbdd9",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "4f11e596-47ec-434a-ac82-a8f7f60a132d",
          "name": "40-45"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 100
      }
    ]
  },
  {
    "id": "86c1b835-7b3f-4a5c-be9c-51aed13e99e6",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "40c2caf5-ea79-436f-abd5-4ca84ba2db44",
      "name": "SARJEET SINGH S/O AMAR SINGH",
      "accountNumber": "CF-FARMER",
      "family": {
        "id": "7c0eb09e-6f52-4ce2-9b4c-e2cb70c9af11",
        "name": "SARJEET SINGH S/O AMAR SINGH"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toFarmer": {
      "id": "fc12ac0d-7614-4a5c-ac6a-c30ee3234c0f",
      "name": "JASVINDER SINGH S/O GURMEET SINGH",
      "accountNumber": "CF-2026",
      "family": {
        "id": "1e8dd5af-2343-4e50-b3c2-d9329b192476",
        "name": "JASVINDER SINGH S/O GURMEET SINGH"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Jasvinder Singh S/O Gurmeet Singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 24",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:20:18.291123",
    "updatedAt": "2026-12-21T20:20:18.291123",
    "lines": [
      {
        "id": "456c066d-ccf3-490c-925a-daa44c9b17b9",
        "variety": {
          "id": "7d3cdfa7-fd81-4f04-b8ac-c7df9251c237",
          "name": "Himalini"
        },
        "seedSize": {
          "id": "957fb188-5b1c-403a-b1c5-96018ebe1d14",
          "name": "40-45"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 55
      }
    ]
  },
  {
    "id": "36f258da-62ed-4f4b-8c4d-ae3fe745c72a",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "f4b36268-83d8-4c65-950a-6c95c423568f",
      "name": "Paramjeet Singh S/O Malkeet Singh",
      "accountNumber": "CF-2026-057",
      "family": {
        "id": "86884813-7370-470b-b781-4bb45f3070e4",
        "name": "Paramjeet Singh S/O Malkeet Singh"
      },
      "station": {
        "id": "4c5b2a5a-b8c7-4e87-8abb-4b74beb05a6c",
        "name": "Banda"
      }
    },
    "toFarmer": {
      "id": "95094978-2b10-48f0-b906-a5952958ce4a",
      "name": "Gagandeep Singh S/O Gurdeep Singh",
      "accountNumber": "CF-2026-047",
      "family": {
        "id": "e0a45ef5-4357-4206-bbcb-dc0cb36c3e34",
        "name": "Gagandeep Singh S/O Gurdeep Singh"
      },
      "station": {
        "id": "4c5b2a5a-b8c7-4e87-8abb-4b74beb05a6c",
        "name": "Banda"
      }
    },
    "toLocation": "Gagandeep Singh S/O Gurdeep Singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 23",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:20:04.864665",
    "updatedAt": "2026-12-21T20:20:04.864665",
    "lines": [
      {
        "id": "cfe8e206-6826-4c9a-9ea4-66ee653c6683",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "cccaaaa2-e7e3-4c19-a457-c676fc4ce353",
          "name": "35-40"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 34
      }
    ]
  },
  {
    "id": "66ab9f22-e3dc-490f-8ff8-f6acb61dadd8",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "67bf1e88-fbcc-43c4-8be5-3c32be852d54",
      "name": "Ranjit Singh Gill S/O Gyan Singh Gill",
      "accountNumber": "CF-2026-036",
      "family": {
        "id": "91d6a9c6-d212-4bf7-a394-107199a754d4",
        "name": "Ranjit Singh Gill"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toFarmer": {
      "id": "d3acfbb5-870f-4b36-b9d8-6ceeddef2eac",
      "name": "Harcharan Singh Sandhu s/o Charan Singh Sandhu",
      "accountNumber": "CF-2026-027",
      "family": {
        "id": "b39cb118-7cda-4cd7-a30b-710bdb03bfd6",
        "name": "Harcharan Singh Family"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Harcharan Singh Sandhu s/o Charan Singh Sandhu",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 21",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:19:51.446347",
    "updatedAt": "2026-12-21T20:19:51.446347",
    "lines": [
      {
        "id": "417999ea-5601-4e6d-9cab-14b72750d48f",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "f2cd707f-ebed-4ffe-b706-552ba83bfcd0",
          "name": "45-50"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 32
      }
    ]
  },
  {
    "id": "d6a664bd-bead-4e79-b607-e8ca22dc56aa",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "ee5bca7b-179f-4845-ac08-0c21db608d6a",
      "name": "Gurpal Singh S/O Satnam Singh",
      "accountNumber": "CF-2026-025",
      "family": {
        "id": "b2feebcc-a215-4638-9693-72d384b9df5d",
        "name": "Gurpal Singh Family"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toFarmer": {
      "id": "c818af5a-1f67-489c-a069-898207d6a670",
      "name": "Rajbir Kaur w/o Gurpal singh",
      "accountNumber": "CF-2026-082",
      "family": {
        "id": "b2feebcc-a215-4638-9693-72d384b9df5d",
        "name": "Gurpal Singh Family"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Rajbir Kaur w/o Gurpal singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 35",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:19:19.396909",
    "updatedAt": "2026-12-21T20:19:19.396909",
    "lines": [
      {
        "id": "389190d0-b94e-4058-a131-d912692a5960",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "f2cd707f-ebed-4ffe-b706-552ba83bfcd0",
          "name": "45-50"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 41
      }
    ]
  },
  {
    "id": "1b01b9f7-3571-461b-ad81-8e17085efde8",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "4c157edf-841e-4f02-900f-d975ebb53e53",
      "name": "Mohinder Singh S/O Prem Singh",
      "accountNumber": "CF-2026-033",
      "family": {
        "id": "ba26eaff-4ad9-4b60-a530-dd4f95e1c7fd",
        "name": "Mohinder Singh S/O Prem Singh"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toFarmer": {
      "id": "06b053e3-92a9-4bdd-a58f-790edeafb271",
      "name": "Paramjeet Singh Bains S/O Sadhu Singh",
      "accountNumber": "CF-2026-013",
      "family": {
        "id": "297d622e-7357-42f0-9bca-0ab6c583e154",
        "name": "Paramjeet Singh Bains S/O Sadhu Singh"
      },
      "station": {
        "id": "151a85fe-7e60-4fdb-9ba5-835d55f6de43",
        "name": "Kashipur"
      }
    },
    "toLocation": "Paramjeet Singh Bains S/O Sadhu Singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 34",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:19:06.195837",
    "updatedAt": "2026-12-21T20:19:06.195837",
    "lines": [
      {
        "id": "aa52b57d-f644-446f-b307-8f0839c9feb6",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "4f11e596-47ec-434a-ac82-a8f7f60a132d",
          "name": "40-45"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 17
      }
    ]
  },
  {
    "id": "061ed3a3-751b-49a5-81f7-c4e86587d676",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "34a9996e-12f0-4adb-a6ce-6dd129e9483f",
      "name": "Sukhman Singh Punia S/O Ajit Singh Punia",
      "accountNumber": "CF-2026-083",
      "family": {
        "id": "f6322ec3-ab07-47ab-8ed0-86166dd82b36",
        "name": "Ajit Singh Family"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toFarmer": {
      "id": "d3acfbb5-870f-4b36-b9d8-6ceeddef2eac",
      "name": "Harcharan Singh Sandhu s/o Charan Singh Sandhu",
      "accountNumber": "CF-2026-027",
      "family": {
        "id": "b39cb118-7cda-4cd7-a30b-710bdb03bfd6",
        "name": "Harcharan Singh Family"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Harcharan Singh Sandhu s/o Charan Singh Sandhu",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 33",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:18:52.443559",
    "updatedAt": "2026-12-21T20:18:52.443559",
    "lines": [
      {
        "id": "806d1d11-da1d-467d-aa66-e9e703b98b9e",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "f236fdff-2642-4be4-b404-9f6cbfbf5561",
          "name": "50-55"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 20
      }
    ]
  },
  {
    "id": "bbc2811c-5dec-406a-a10f-b2286f6f616a",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "a591bc28-4788-4271-b620-d2bdeefd0b95",
      "name": "Parjeet Kaur W/O Gurpreet Singh",
      "accountNumber": "CF-2026-071",
      "family": {
        "id": "4bea8223-ad04-437d-9a76-95bf7b4123fd",
        "name": "Parjeet Kaur W/O Gurpreet Singh"
      },
      "station": {
        "id": "9d731215-38e6-4838-a5b2-3d706f2106d3",
        "name": "Puranpur"
      }
    },
    "toFarmer": {
      "id": "3b63734f-d321-4353-ad4e-adb58f61eab6",
      "name": "Avtar Singh S/O Arjun Singh",
      "accountNumber": "CF-2026-063",
      "family": {
        "id": "951b3755-a91c-4212-b2d0-fa9cd03c028a",
        "name": "Avtar Singh Family"
      },
      "station": {
        "id": "9d731215-38e6-4838-a5b2-3d706f2106d3",
        "name": "Puranpur"
      }
    },
    "toLocation": "Avtar Singh S/O Arjun Singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 32",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:18:39.524703",
    "updatedAt": "2026-12-21T20:18:39.524703",
    "lines": [
      {
        "id": "a6533829-2678-42b9-8984-b7827f57796e",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "f2cd707f-ebed-4ffe-b706-552ba83bfcd0",
          "name": "45-50"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 75
      }
    ]
  },
  {
    "id": "0261160a-832a-4629-9257-c0a9dfa625b7",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "859a74e0-c2ed-4889-8924-218b702b296b",
      "name": "Sohan Singh s/o Sukhdev Singh",
      "accountNumber": "CF-2026-098",
      "family": {
        "id": "aab51877-7d57-46c1-b6b8-e223669090be",
        "name": "Sohan Singh s/o Sukhdev Singh"
      },
      "station": {
        "id": "9d731215-38e6-4838-a5b2-3d706f2106d3",
        "name": "Puranpur"
      }
    },
    "toFarmer": {
      "id": "3b63734f-d321-4353-ad4e-adb58f61eab6",
      "name": "Avtar Singh S/O Arjun Singh",
      "accountNumber": "CF-2026-063",
      "family": {
        "id": "951b3755-a91c-4212-b2d0-fa9cd03c028a",
        "name": "Avtar Singh Family"
      },
      "station": {
        "id": "9d731215-38e6-4838-a5b2-3d706f2106d3",
        "name": "Puranpur"
      }
    },
    "toLocation": "Avtar Singh S/O Arjun Singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 31",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:18:26.080073",
    "updatedAt": "2026-12-21T20:18:26.080073",
    "lines": [
      {
        "id": "8e3c5d9b-44f6-4d55-b361-8f69de15467d",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "cccaaaa2-e7e3-4c19-a457-c676fc4ce353",
          "name": "35-40"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 7
      }
    ]
  },
  {
    "id": "4d7ae421-e6e3-45a6-b589-1fae5ad6f30b",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "45e5609f-3111-42da-a8e3-35f4665dd7a0",
      "name": "Hardeep Singh S/O Mukhtiar Singh",
      "accountNumber": "CF-2026-065",
      "family": {
        "id": "81f5bdda-315e-4eb3-84c6-20646d32968d",
        "name": "Hardeep Singh S/O Mukhtiar Singh"
      },
      "station": {
        "id": "9d731215-38e6-4838-a5b2-3d706f2106d3",
        "name": "Puranpur"
      }
    },
    "toFarmer": {
      "id": "3b63734f-d321-4353-ad4e-adb58f61eab6",
      "name": "Avtar Singh S/O Arjun Singh",
      "accountNumber": "CF-2026-063",
      "family": {
        "id": "951b3755-a91c-4212-b2d0-fa9cd03c028a",
        "name": "Avtar Singh Family"
      },
      "station": {
        "id": "9d731215-38e6-4838-a5b2-3d706f2106d3",
        "name": "Puranpur"
      }
    },
    "toLocation": "Avtar Singh S/O Arjun Singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 30",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:18:13.039144",
    "updatedAt": "2026-12-21T20:18:13.039144",
    "lines": [
      {
        "id": "bb645c6c-9f42-4581-86ac-8e90f4ee88ed",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "4ed65d22-0b5f-45f5-970d-8a8fabc24b3b",
          "name": "30-40"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 22
      }
    ]
  },
  {
    "id": "f35bd931-90f9-4911-8d0f-3b5cbae035da",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "90198aee-0b67-4a8a-b5df-1fe496565be6",
      "name": "Amarjit Singh S/O Harpal Singh",
      "accountNumber": "CF-2026-021",
      "family": {
        "id": "cce8aa28-d54e-41ca-9035-61ee5c663de6",
        "name": "Amarjit Singh S/O Harpal Singh"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toFarmer": {
      "id": "fc12ac0d-7614-4a5c-ac6a-c30ee3234c0f",
      "name": "JASVINDER SINGH S/O GURMEET SINGH",
      "accountNumber": "CF-2026",
      "family": {
        "id": "1e8dd5af-2343-4e50-b3c2-d9329b192476",
        "name": "JASVINDER SINGH S/O GURMEET SINGH"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Jasvinder Singh S/O Gurmeet Singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 29",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:17:59.608727",
    "updatedAt": "2026-12-21T20:17:59.608727",
    "lines": [
      {
        "id": "5b5e1f2b-7556-4eb0-9fec-bc90f4c79fcd",
        "variety": {
          "id": "7d3cdfa7-fd81-4f04-b8ac-c7df9251c237",
          "name": "Himalini"
        },
        "seedSize": {
          "id": "957fb188-5b1c-403a-b1c5-96018ebe1d14",
          "name": "40-45"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 8
      }
    ]
  },
  {
    "id": "1707bba4-dff1-40b4-8cb8-e997969c1fbb",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "90198aee-0b67-4a8a-b5df-1fe496565be6",
      "name": "Amarjit Singh S/O Harpal Singh",
      "accountNumber": "CF-2026-021",
      "family": {
        "id": "cce8aa28-d54e-41ca-9035-61ee5c663de6",
        "name": "Amarjit Singh S/O Harpal Singh"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toFarmer": {
      "id": "d3acfbb5-870f-4b36-b9d8-6ceeddef2eac",
      "name": "Harcharan Singh Sandhu s/o Charan Singh Sandhu",
      "accountNumber": "CF-2026-027",
      "family": {
        "id": "b39cb118-7cda-4cd7-a30b-710bdb03bfd6",
        "name": "Harcharan Singh Family"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Harcharan Singh Sandhu s/o Charan Singh Sandhu",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 28",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:17:46.146447",
    "updatedAt": "2026-12-21T20:17:46.146447",
    "lines": [
      {
        "id": "a2e717ea-adf0-4883-8465-2fa8ba233992",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "cccaaaa2-e7e3-4c19-a457-c676fc4ce353",
          "name": "35-40"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 10
      }
    ]
  },
  {
    "id": "62efc60a-7c31-48d3-9d3f-e4783fc92324",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "90198aee-0b67-4a8a-b5df-1fe496565be6",
      "name": "Amarjit Singh S/O Harpal Singh",
      "accountNumber": "CF-2026-021",
      "family": {
        "id": "cce8aa28-d54e-41ca-9035-61ee5c663de6",
        "name": "Amarjit Singh S/O Harpal Singh"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toFarmer": {
      "id": "9b344bbb-b618-400e-b626-6dc08a6abfbe",
      "name": "JASVINDER SINGH S/O PARGAT SINGH",
      "accountNumber": "CF-FARMER-NEW",
      "family": {
        "id": "6ff840e8-d638-4289-909f-8c403ce349d9",
        "name": "JASVINDER SINGH S/O PARGAT SINGH"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Jasvinder Singh S/O Pargat Singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 27",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:17:32.669554",
    "updatedAt": "2026-12-21T20:17:32.669554",
    "lines": [
      {
        "id": "13a57731-a1f5-496b-a9ba-47daf9cb0a0f",
        "variety": {
          "id": "7d3cdfa7-fd81-4f04-b8ac-c7df9251c237",
          "name": "Himalini"
        },
        "seedSize": {
          "id": "957fb188-5b1c-403a-b1c5-96018ebe1d14",
          "name": "40-45"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 5
      }
    ]
  },
  {
    "id": "aa5cedb7-451b-4d83-97da-2b4b730f9a42",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "af274b03-d273-4853-8856-3e8eb32bd0c8",
      "name": "Gurvinder Singh S/O Manjeet Singh",
      "accountNumber": "CF-2026-009",
      "family": {
        "id": "5f60ee01-0cc0-47e6-af01-63050144c80a",
        "name": "Gurvinder Singh S/O Manjeet Singh"
      },
      "station": {
        "id": "151a85fe-7e60-4fdb-9ba5-835d55f6de43",
        "name": "Kashipur"
      }
    },
    "toFarmer": {
      "id": "1ddaef27-d6e0-4e5d-846f-f5a93ecd0e63",
      "name": "Manmohan Singh Sandhu S/O Kuldeep Singh",
      "accountNumber": "CF-2026-032",
      "family": {
        "id": "467b5080-9a6d-48e9-b560-9e4b785a9e0c",
        "name": "Manmohan Singh Sandhu S/O Kuldeep Singh"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Manmohan Singh Sandhu S/O Kuldeep Singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 20",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:16:08.634985",
    "updatedAt": "2026-12-21T20:16:08.634985",
    "lines": [
      {
        "id": "905e706c-ac63-4cdd-8e4d-c8eb41425b4d",
        "variety": {
          "id": "7d3cdfa7-fd81-4f04-b8ac-c7df9251c237",
          "name": "Himalini"
        },
        "seedSize": {
          "id": "957fb188-5b1c-403a-b1c5-96018ebe1d14",
          "name": "40-45"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 18
      }
    ]
  },
  {
    "id": "59dfbcae-f06e-4d33-83f8-33c198fdf041",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "0b1c839f-65c7-4876-94e9-0e76d86b1515",
      "name": "Jagjeet Singh S/O Satnam Singh",
      "accountNumber": "CF-2026-026",
      "family": {
        "id": "7eb44991-1593-415c-89c6-f6906225ec97",
        "name": "Jagjeet Singh S/O Satnam Singh"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toFarmer": {
      "id": "9bd96802-3666-48b3-a289-dbb306568f11",
      "name": "Satnam Singh s/o Jagir singh",
      "accountNumber": "CF-2026-081",
      "family": {
        "id": "b2feebcc-a215-4638-9693-72d384b9df5d",
        "name": "Gurpal Singh Family"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Satnam Singh s/o Jagir singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 18",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:15:52.87597",
    "updatedAt": "2026-12-21T20:15:52.87597",
    "lines": [
      {
        "id": "7a4a98fd-ea5c-49c8-ba9f-7921e9f20c7e",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "cccaaaa2-e7e3-4c19-a457-c676fc4ce353",
          "name": "35-40"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 105
      }
    ]
  },
  {
    "id": "f2c3ce59-7f61-4faf-bae4-d0d498b66554",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "90198aee-0b67-4a8a-b5df-1fe496565be6",
      "name": "Amarjit Singh S/O Harpal Singh",
      "accountNumber": "CF-2026-021",
      "family": {
        "id": "cce8aa28-d54e-41ca-9035-61ee5c663de6",
        "name": "Amarjit Singh S/O Harpal Singh"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toFarmer": {
      "id": "c3ebd0fa-de07-45ce-aa0a-93a8876aa4fc",
      "name": "Sartaj Singh Sidhu S/O Hardev Singh Sidhu",
      "accountNumber": "CF-2026-037",
      "family": {
        "id": "52070242-cf0b-4ba7-9795-8572b011edde",
        "name": "Sartaj singh family"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Sartaj Singh Sidhu S/O Hardev Singh Sidhu",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 17",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:15:39.30086",
    "updatedAt": "2026-12-21T20:15:39.30086",
    "lines": [
      {
        "id": "d931b34a-8176-44a9-8271-d4a5b7b0e179",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "cccaaaa2-e7e3-4c19-a457-c676fc4ce353",
          "name": "35-40"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 2
      }
    ]
  },
  {
    "id": "89f60a7f-c3b5-48a6-8f8e-20560a00b30d",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "90198aee-0b67-4a8a-b5df-1fe496565be6",
      "name": "Amarjit Singh S/O Harpal Singh",
      "accountNumber": "CF-2026-021",
      "family": {
        "id": "cce8aa28-d54e-41ca-9035-61ee5c663de6",
        "name": "Amarjit Singh S/O Harpal Singh"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toFarmer": {
      "id": "1ddaef27-d6e0-4e5d-846f-f5a93ecd0e63",
      "name": "Manmohan Singh Sandhu S/O Kuldeep Singh",
      "accountNumber": "CF-2026-032",
      "family": {
        "id": "467b5080-9a6d-48e9-b560-9e4b785a9e0c",
        "name": "Manmohan Singh Sandhu S/O Kuldeep Singh"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Manmohan Singh Sandhu S/O Kuldeep Singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 16",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:15:26.315206",
    "updatedAt": "2026-12-21T20:15:26.315206",
    "lines": [
      {
        "id": "00357b79-337e-4b82-b0f0-5b0b35727ac3",
        "variety": {
          "id": "7d3cdfa7-fd81-4f04-b8ac-c7df9251c237",
          "name": "Himalini"
        },
        "seedSize": {
          "id": "957fb188-5b1c-403a-b1c5-96018ebe1d14",
          "name": "40-45"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 5
      }
    ]
  },
  {
    "id": "c970cc12-9e99-4fc7-994c-4d959d284e11",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "2ffe0329-0b0c-4896-b03f-1fb81a913dcd",
      "name": "Kamal Jeet Singh S/O Shivraj Singh",
      "accountNumber": "CF-2026-053",
      "family": {
        "id": "71108bac-4ff4-4e6a-a2d3-1b39cbcc2f88",
        "name": "Kamal Jeet Singh S/O Shivraj Singh"
      },
      "station": {
        "id": "4c5b2a5a-b8c7-4e87-8abb-4b74beb05a6c",
        "name": "Banda"
      }
    },
    "toFarmer": {
      "id": "78bef269-8285-4ee9-8f34-56488ba800cf",
      "name": "Sarvjeet Singh S/O Baljeet Singh",
      "accountNumber": "CF-2026-072",
      "family": {
        "id": "529ffb00-d4d5-4512-8ec2-7ad9baa1b568",
        "name": "Sarvjeet Singh S/O Baljeet Singh"
      },
      "station": {
        "id": "9d731215-38e6-4838-a5b2-3d706f2106d3",
        "name": "Puranpur"
      }
    },
    "toLocation": "Sarvjeet Singh S/O Baljeet Singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 15",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:15:13.384227",
    "updatedAt": "2026-12-21T20:15:13.384227",
    "lines": [
      {
        "id": "c81d1712-6a3e-4b0a-982a-63869551d5f2",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "cccaaaa2-e7e3-4c19-a457-c676fc4ce353",
          "name": "35-40"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 6
      }
    ]
  },
  {
    "id": "8da95800-ff7d-4f0f-aef4-486aa43b761c",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "5283f045-20ca-41ae-8c2a-111a9b7a60eb",
      "name": "Kiran Deep Kaur w/o Gurudev Singh",
      "accountNumber": "CF-2026-097",
      "family": {
        "id": "c723b18a-ebf7-4f02-850c-afb1afe26c94",
        "name": "Gurdev Singh family"
      },
      "station": {
        "id": "4c5b2a5a-b8c7-4e87-8abb-4b74beb05a6c",
        "name": "Banda"
      }
    },
    "toFarmer": {
      "id": "9bd96802-3666-48b3-a289-dbb306568f11",
      "name": "Satnam Singh s/o Jagir singh",
      "accountNumber": "CF-2026-081",
      "family": {
        "id": "b2feebcc-a215-4638-9693-72d384b9df5d",
        "name": "Gurpal Singh Family"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Satnam Singh s/o Jagir singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 13",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:14:59.923071",
    "updatedAt": "2026-12-21T20:14:59.923071",
    "lines": [
      {
        "id": "5c51678c-6afb-40b1-a455-785a6f7ed7a5",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "839cd074-d95f-41d1-80e2-bffccee8290c",
          "name": "30-35"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 62
      }
    ]
  },
  {
    "id": "a8c73b70-5dce-4874-b720-586aac4c47f7",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "9ac09510-0324-4e50-83b4-48448a1bc460",
      "name": "Kuldeep Singh S/O Laxman Singh",
      "accountNumber": "CF-2026-054",
      "family": {
        "id": "de932065-bbad-4757-904a-e609af4828da",
        "name": "Kuldeep Singh S/O Laxman Singh"
      },
      "station": {
        "id": "4c5b2a5a-b8c7-4e87-8abb-4b74beb05a6c",
        "name": "Banda"
      }
    },
    "toFarmer": {
      "id": "4ec512c0-b078-428e-9aee-d7107820f464",
      "name": "Deepak Kumar S/O Tirath Ram Sharma",
      "accountNumber": "CF-2026-046",
      "family": {
        "id": "6420b3fb-0245-4cce-8b49-312d84d10bae",
        "name": "Deepak kumar family"
      },
      "station": {
        "id": "4c5b2a5a-b8c7-4e87-8abb-4b74beb05a6c",
        "name": "Banda"
      }
    },
    "toLocation": "Deepak Kumar S/O Tirath Ram Sharma",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 11",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:14:46.531735",
    "updatedAt": "2026-12-21T20:14:46.531735",
    "lines": [
      {
        "id": "dbe6ae6a-bb7e-421f-a8b7-cf425b00f79b",
        "variety": {
          "id": "7d3cdfa7-fd81-4f04-b8ac-c7df9251c237",
          "name": "Himalini"
        },
        "seedSize": {
          "id": "957fb188-5b1c-403a-b1c5-96018ebe1d14",
          "name": "40-45"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 23
      }
    ]
  },
  {
    "id": "a899e1e8-b59d-4e97-ae56-35e6092aeb11",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "3b63734f-d321-4353-ad4e-adb58f61eab6",
      "name": "Avtar Singh S/O Arjun Singh",
      "accountNumber": "CF-2026-063",
      "family": {
        "id": "951b3755-a91c-4212-b2d0-fa9cd03c028a",
        "name": "Avtar Singh Family"
      },
      "station": {
        "id": "9d731215-38e6-4838-a5b2-3d706f2106d3",
        "name": "Puranpur"
      }
    },
    "toFarmer": {
      "id": "26b32618-553c-4b37-953e-83c341693e09",
      "name": "Pawan Kumar Singh S/O Dharam Singh",
      "accountNumber": "CF-2026-066",
      "family": {
        "id": "26d0690b-c420-4172-a322-3baa7d356e31",
        "name": "Pawan kumar family"
      },
      "station": {
        "id": "9d731215-38e6-4838-a5b2-3d706f2106d3",
        "name": "Puranpur"
      }
    },
    "toLocation": "Pawan Kumar Singh S/O Dharam Singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 10",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:14:33.443728",
    "updatedAt": "2026-12-21T20:14:33.443728",
    "lines": [
      {
        "id": "35268758-535a-41f1-9e56-85c1598808c7",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "4ed65d22-0b5f-45f5-970d-8a8fabc24b3b",
          "name": "30-40"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 147
      }
    ]
  },
  {
    "id": "0056c11c-fa10-4955-8b63-5fd2accee545",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "e8f5f356-b7af-4540-96f2-660078fe7a36",
      "name": "Samar Pal Singh Grewal S/O Inderjeet Singh Grewal",
      "accountNumber": "CF-2026-014",
      "family": {
        "id": "fcd2be05-9ca5-4e71-ae58-e087ce274858",
        "name": "Samar Pal Singh Family"
      },
      "station": {
        "id": "151a85fe-7e60-4fdb-9ba5-835d55f6de43",
        "name": "Kashipur"
      }
    },
    "toFarmer": {
      "id": "f0daba53-1369-45b2-94f4-4c97909966bb",
      "name": "Vineeta Singh W/O Prabhakar Vardhan Singh",
      "accountNumber": "CF-2026-040",
      "family": {
        "id": "46e9531a-4eaf-4292-b1a6-c6d621ed21fd",
        "name": "Vineeta Singh W/O Prabhakar Vardhan Singh"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Vineeta Singh W/O Prabhakar Vardhan Singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 9",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:14:20.502602",
    "updatedAt": "2026-12-21T20:14:20.502602",
    "lines": [
      {
        "id": "5d1ed4d9-6109-4a65-9677-6ecbcdc10839",
        "variety": {
          "id": "7d3cdfa7-fd81-4f04-b8ac-c7df9251c237",
          "name": "Himalini"
        },
        "seedSize": {
          "id": "957fb188-5b1c-403a-b1c5-96018ebe1d14",
          "name": "40-45"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 9
      }
    ]
  },
  {
    "id": "b1d28180-7f7d-4a2b-ac59-2cfe77888c0c",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "34a9996e-12f0-4adb-a6ce-6dd129e9483f",
      "name": "Sukhman Singh Punia S/O Ajit Singh Punia",
      "accountNumber": "CF-2026-083",
      "family": {
        "id": "f6322ec3-ab07-47ab-8ed0-86166dd82b36",
        "name": "Ajit Singh Family"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toFarmer": {
      "id": "092caf4c-143e-4cf7-844a-8f1307bfd23e",
      "name": "Dilmohan Singh S/O Bakshish Singh",
      "accountNumber": "CF-2026-024",
      "family": {
        "id": "2328b04c-34bb-4170-ac8b-194f53cd0f43",
        "name": "Dilmohan Singh S/O Bakshish Singh"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Dilmohan Singh S/O Bakshish Singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 8",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:14:07.058569",
    "updatedAt": "2026-12-21T20:14:07.058569",
    "lines": [
      {
        "id": "2643edee-750a-4ec6-9adf-d271777ed847",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "cf8c214a-1772-413a-8e36-db0755ce1e91",
          "name": "52-60"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 40
      }
    ]
  },
  {
    "id": "fd8d1423-3125-4367-b4f4-5d7e98b2c893",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "1a69a71e-4988-47cc-8e4c-0fc768366610",
      "name": "Bhajan lal S/O Balvir Chand",
      "accountNumber": "4502000100008703",
      "family": {
        "id": "4690a2bc-53e8-490c-8464-cf71231a12c7",
        "name": "Bhajan lal S/O Balvir Chand"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toFarmer": {
      "id": "d5071390-c0c5-4e4d-948f-f13c1e7c2930",
      "name": "Shalini Goyal W/O Vishal Goyal",
      "accountNumber": "CF-2026-039",
      "family": {
        "id": "792fffd7-3eee-47c2-8695-e240488d9843",
        "name": "Shalini Goyal W/O Vishal Goyal"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Shalini Goyal W/O Vishal Goyal",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 7",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:13:53.568309",
    "updatedAt": "2026-12-21T20:13:53.568309",
    "lines": [
      {
        "id": "f55e3ff4-457f-4337-b6e4-646f0b077709",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "f2cd707f-ebed-4ffe-b706-552ba83bfcd0",
          "name": "45-50"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 31
      }
    ]
  },
  {
    "id": "c5d11cef-91a7-4af3-879b-a0faea9f96c5",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "61e806f5-c0f8-4473-b935-2339043c557e",
      "name": "Sunil Dogra s/o Phool Singh",
      "accountNumber": "CF-2026-042",
      "family": {
        "id": "4c77be74-ab12-40d7-a0a7-00479639a92b",
        "name": "Sunil Dogra s/o Phool Singh"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toFarmer": {
      "id": "34481092-14c7-4487-9975-116f3afe9c67",
      "name": "Ravtej Singh Bual s/o Jasvir Singh Bual",
      "accountNumber": "CF-2026-108",
      "family": {
        "id": "3ac15fd2-532b-4e21-8e52-fbf0f3efddf6",
        "name": "Ravtej Singh Bual s/o Jasvir Singh Bual"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Ravtej Singh Bual s/o Jasvir Singh Bual",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 6",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:13:40.216209",
    "updatedAt": "2026-12-21T20:13:40.216209",
    "lines": [
      {
        "id": "6abc11fa-1d24-4a84-9766-d2c15398da0c",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "cccaaaa2-e7e3-4c19-a457-c676fc4ce353",
          "name": "35-40"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 1
      }
    ]
  },
  {
    "id": "f2664ab2-d114-43b5-860e-96573d73e937",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "61e806f5-c0f8-4473-b935-2339043c557e",
      "name": "Sunil Dogra s/o Phool Singh",
      "accountNumber": "CF-2026-042",
      "family": {
        "id": "4c77be74-ab12-40d7-a0a7-00479639a92b",
        "name": "Sunil Dogra s/o Phool Singh"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toFarmer": {
      "id": "d5071390-c0c5-4e4d-948f-f13c1e7c2930",
      "name": "Shalini Goyal W/O Vishal Goyal",
      "accountNumber": "CF-2026-039",
      "family": {
        "id": "792fffd7-3eee-47c2-8695-e240488d9843",
        "name": "Shalini Goyal W/O Vishal Goyal"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Shalini Goyal W/O Vishal Goyal",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 5",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:13:26.630496",
    "updatedAt": "2026-12-21T20:13:26.630496",
    "lines": [
      {
        "id": "71853aea-7905-4d0b-bf8c-2cd5b9f7b80c",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "cccaaaa2-e7e3-4c19-a457-c676fc4ce353",
          "name": "35-40"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 28
      }
    ]
  },
  {
    "id": "0da24b20-19de-480d-ac4e-ad8b93183035",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "90198aee-0b67-4a8a-b5df-1fe496565be6",
      "name": "Amarjit Singh S/O Harpal Singh",
      "accountNumber": "CF-2026-021",
      "family": {
        "id": "cce8aa28-d54e-41ca-9035-61ee5c663de6",
        "name": "Amarjit Singh S/O Harpal Singh"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toFarmer": {
      "id": "eb00c13c-4706-4871-812b-720de1b6bad0",
      "name": "Ranjeet Singh Brah S/O Chanan Singh Brah",
      "accountNumber": "CF-2026-035",
      "family": {
        "id": "1a5b7935-61a7-4f29-88e0-5acc3ae2aac9",
        "name": "Ranjeet Singh Brah S/O Chanan Singh Brah"
      },
      "station": {
        "id": "3059c1a3-9c3b-4721-9a10-657077f15d6b",
        "name": "Bazpur"
      }
    },
    "toLocation": "Ranjeet Singh Brah S/O Chanan Singh Brah",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 4",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:13:13.177531",
    "updatedAt": "2026-12-21T20:13:13.177531",
    "lines": [
      {
        "id": "9127168b-483a-4a55-b9be-ed5972813313",
        "variety": {
          "id": "7d3cdfa7-fd81-4f04-b8ac-c7df9251c237",
          "name": "Himalini"
        },
        "seedSize": {
          "id": "957fb188-5b1c-403a-b1c5-96018ebe1d14",
          "name": "40-45"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 13
      }
    ]
  },
  {
    "id": "66ba28ee-634e-474c-9883-b2a6f32a0386",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "95094978-2b10-48f0-b906-a5952958ce4a",
      "name": "Gagandeep Singh S/O Gurdeep Singh",
      "accountNumber": "CF-2026-047",
      "family": {
        "id": "e0a45ef5-4357-4206-bbcb-dc0cb36c3e34",
        "name": "Gagandeep Singh S/O Gurdeep Singh"
      },
      "station": {
        "id": "4c5b2a5a-b8c7-4e87-8abb-4b74beb05a6c",
        "name": "Banda"
      }
    },
    "toFarmer": {
      "id": "9ac09510-0324-4e50-83b4-48448a1bc460",
      "name": "Kuldeep Singh S/O Laxman Singh",
      "accountNumber": "CF-2026-054",
      "family": {
        "id": "de932065-bbad-4757-904a-e609af4828da",
        "name": "Kuldeep Singh S/O Laxman Singh"
      },
      "station": {
        "id": "4c5b2a5a-b8c7-4e87-8abb-4b74beb05a6c",
        "name": "Banda"
      }
    },
    "toLocation": "Kuldeep Singh S/O Laxman Singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 3",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:12:59.733968",
    "updatedAt": "2026-12-21T20:12:59.733968",
    "lines": [
      {
        "id": "0624bc35-5325-40bd-8f97-49fe03799d63",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "cccaaaa2-e7e3-4c19-a457-c676fc4ce353",
          "name": "35-40"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 5
      }
    ]
  },
  {
    "id": "ce7b1892-b540-47dc-bcb7-5c70bf31f695",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "26b32618-553c-4b37-953e-83c341693e09",
      "name": "Pawan Kumar Singh S/O Dharam Singh",
      "accountNumber": "CF-2026-066",
      "family": {
        "id": "26d0690b-c420-4172-a322-3baa7d356e31",
        "name": "Pawan kumar family"
      },
      "station": {
        "id": "9d731215-38e6-4838-a5b2-3d706f2106d3",
        "name": "Puranpur"
      }
    },
    "toFarmer": {
      "id": "3b63734f-d321-4353-ad4e-adb58f61eab6",
      "name": "Avtar Singh S/O Arjun Singh",
      "accountNumber": "CF-2026-063",
      "family": {
        "id": "951b3755-a91c-4212-b2d0-fa9cd03c028a",
        "name": "Avtar Singh Family"
      },
      "station": {
        "id": "9d731215-38e6-4838-a5b2-3d706f2106d3",
        "name": "Puranpur"
      }
    },
    "toLocation": "Avtar Singh S/O Arjun Singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 2",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:12:46.343636",
    "updatedAt": "2026-12-21T20:12:46.343636",
    "lines": [
      {
        "id": "c7cf1ad3-17b8-4b6c-85e0-004162005645",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "3e8efe5d-ec0e-45b3-865b-62dc2de5e4b9",
          "name": "40-52"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 196
      }
    ]
  },
  {
    "id": "da2b3778-eeab-4d02-8ed0-08942892e900",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "5283f045-20ca-41ae-8c2a-111a9b7a60eb",
      "name": "Kiran Deep Kaur w/o Gurudev Singh",
      "accountNumber": "CF-2026-097",
      "family": {
        "id": "c723b18a-ebf7-4f02-850c-afb1afe26c94",
        "name": "Gurdev Singh family"
      },
      "station": {
        "id": "4c5b2a5a-b8c7-4e87-8abb-4b74beb05a6c",
        "name": "Banda"
      }
    },
    "toFarmer": {
      "id": "720c9ac2-7716-48b3-8445-c9b055c80a1e",
      "name": "Amandeep Singh S/O Jaspal Singh",
      "accountNumber": "CF-2026-044",
      "family": {
        "id": "1ad6b9cc-6c65-4b45-9612-4be3bb209ee5",
        "name": "Amandeep Singh Family"
      },
      "station": {
        "id": "4c5b2a5a-b8c7-4e87-8abb-4b74beb05a6c",
        "name": "Banda"
      }
    },
    "toLocation": "Amandeep Singh S/O Jaspal Singh",
    "truckNumber": "TBD",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 22",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:06:58.828073",
    "updatedAt": "2026-12-21T20:06:58.828073",
    "lines": [
      {
        "id": "78ef9a37-e532-49cd-ac09-156a56edca45",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "839cd074-d95f-41d1-80e2-bffccee8290c",
          "name": "30-35"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 20
      }
    ]
  },
  {
    "id": "94908f9a-b5d7-4b3d-acb9-420e22e63e14",
    "transferDate": "2026-12-21",
    "fromFarmer": {
      "id": "41443a88-cc9c-408a-962e-d3e63f822c07",
      "name": "Jagtar Singh S/O  Pal Singh",
      "accountNumber": "CF-2026-067",
      "family": {
        "id": "fdb8e1e0-1462-463e-b34c-b1e51d39d2b0",
        "name": "Jagtar Singh S/O  Pal Singh"
      },
      "station": {
        "id": "9d731215-38e6-4838-a5b2-3d706f2106d3",
        "name": "Puranpur"
      }
    },
    "toFarmer": {
      "id": "3b63734f-d321-4353-ad4e-adb58f61eab6",
      "name": "Avtar Singh S/O Arjun Singh",
      "accountNumber": "CF-2026-063",
      "family": {
        "id": "951b3755-a91c-4212-b2d0-fa9cd03c028a",
        "name": "Avtar Singh Family"
      },
      "station": {
        "id": "9d731215-38e6-4838-a5b2-3d706f2106d3",
        "name": "Puranpur"
      }
    },
    "toLocation": "Avtar Singh S/O Arjun Singh",
    "truckNumber": "TRACTOR TROLLY",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": "As per transfer register S.No. 1 (Jagtar Singh to Avtar Singh, 25 bags B101)",
    "createdBy": {
      "id": "Dr Sridhar",
      "name": "Dr Sridhar"
    },
    "createdAt": "2026-12-21T20:03:07.049508",
    "updatedAt": "2026-12-21T20:03:07.049508",
    "lines": [
      {
        "id": "d009b891-503f-4661-813b-407550d76bf2",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "f2cd707f-ebed-4ffe-b706-552ba83bfcd0",
          "name": "45-50"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 25
      }
    ]
  },
  {
    "id": "6f97ba7d-93df-4d79-8741-74a1ebbd17c8",
    "transferDate": "2026-12-20",
    "fromFarmer": {
      "id": "dd045071-9d4e-4db7-a55d-ebc704ae4e54",
      "name": "Gurmeet Singh Bachhal S/O Puran Singh",
      "accountNumber": "CF-2026-110",
      "family": {
        "id": "66fa265d-9c52-4c3f-a261-ad18564724e6",
        "name": "Gurmeet Singh Bachhal S/O Puran Singh"
      },
      "station": {
        "id": "96127be0-81c3-4ff2-b182-db858ab99773",
        "name": "Bilaspur"
      }
    },
    "toFarmer": {
      "id": "07e0af58-ab3c-4c3a-b989-ac11389251c6",
      "name": "Paramjeet Singh Bachal S/O Nasib Singh",
      "accountNumber": "CF-2026-073",
      "family": {
        "id": "aa533ffd-d0be-431b-ba4d-c4fbc704a84d",
        "name": "Paramjeet Singh Bachal S/O Nasib Singh"
      },
      "station": {
        "id": "96127be0-81c3-4ff2-b182-db858ab99773",
        "name": "Bilaspur"
      }
    },
    "toLocation": "Paramjeet singh bachhal",
    "truckNumber": "TRACTOR TROLLY",
    "driverMobileNumber": null,
    "gatePassNumber": null,
    "weightSlipNumber": null,
    "grossWeightKg": null,
    "tareWeightKg": null,
    "netWeightKg": null,
    "status": "PENDING",
    "remarks": null,
    "createdBy": {
      "id": "Arvind Negi",
      "name": "Arvind Negi"
    },
    "createdAt": "2026-12-07T04:04:50.671171",
    "updatedAt": "2026-12-07T04:04:50.671171",
    "lines": [
      {
        "id": "f6091e24-b70d-4bae-b8c1-f1478191bf78",
        "variety": {
          "id": "3140b659-afb8-4627-85ac-c9959b249093",
          "name": "B101"
        },
        "seedSize": {
          "id": "f2cd707f-ebed-4ffe-b706-552ba83bfcd0",
          "name": "45-50"
        },
        "generation": {
          "id": "4484ef85-47c5-4e81-b4c4-a6c4ef777218",
          "name": "G2"
        },
        "bags": 28
      }
    ]
  }
]

export function productionTransfers(startDate: string, endDate: string): StockTransfer[] {
  const start = startDate.slice(0, 10)
  const end = endDate.slice(0, 10)
  return PRODUCTION_STOCK_TRANSFERS.filter(
    (transfer) => transfer.transferDate >= start && transfer.transferDate <= end,
  )
}
