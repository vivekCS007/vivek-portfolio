# GPT-2 architecture in PyTorch

How can a model configured for 124 million parameters end up with 163 million? I explored that question while building a transformer architecture and running a forward pass in PyTorch.

## Read the notebooks

- [Tokenizer and GPT-2 model](https://github.com/vivekCS007/Tokenizer/blob/main/tokenizer.ipynb) covers tokenization, embeddings, masked multi-head attention, layer normalization, GELU, residual connections and a complete forward pass.
- [Word vectors](https://github.com/vivekCS007/Tokenizer/blob/main/vecor%20embedding.ipynb) explores Word2Vec embeddings.

## Why the counts differ

My implementation counts 163,009,536 parameters with separate token and output matrices. The input table has 50,257 rows of 768 values. Sharing this table with the output projection removes 38,597,376 duplicated parameters from the count, giving 124,412,160.

This is an architecture study. The notebook demonstrates the calculation and forward pass. It does not include a pretrained checkpoint or a complete training run.
