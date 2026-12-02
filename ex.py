# import chromadb

# CON = chromadb.PersistentClient()

# collection = CON.get_collection(
#     name="Schemes_collection_V3"
# )

# print(collection.get())

# from google import genai

# client = genai.Client(http_options={"api_version": "v1beta"}, api_key="AQ.Ab8RN6LGXP5pWMGsAyUSlv2uIuMeuoa-BFR7D02l-7hKkEqsog")

# result = client.decisions.create(
#     model="gemini-decision-1",
#     input="The blue mug I ordered on Monday arrived cracked on Wednesday.",
#     questions={
#         "is_damaged": {
#             "type": "noul",
#             "instructions": "Did the item arrive damaged?",
#         },
#         "queue": {
#             "type": "choice",
#             "instructions": "Which support queue should handle this message?",
#             "criteria": {
#                 "billing": "Payment, invoice, or refund questions.",
#                 "replacements": "Damaged, missing, or wrong items.",
#                 "general": "Product questions and account updates.",
#             },
#         },
#     },
# )

# damaged = result.answers["is_damaged"]
# queue = result.answers["queue"]
# print(f"P(damaged)={damaged.noul:.2f} queue={queue.choice}")
