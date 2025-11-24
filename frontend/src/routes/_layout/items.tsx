import {
  Container,
  Flex,
  Heading,
  Input,
  InputGroup,
  InputLeftElement,
} from "@chakra-ui/react"
import { createFileRoute } from "@tanstack/react-router"
import { FiSearch } from "react-icons/fi"
import { useState } from "react"

import AddItem from "@/components/Items/AddItem"
import ItemsTable from "@/components/Items/ItemsTable"

export const Route = createFileRoute("/_layout/items")({
  component: Items,
})

function Items() {
  const [searchQuery, setSearchQuery] = useState<string>("")

  return (
    <Container maxW="full">
      <Heading size="lg" pt={12}>
        Items Management
      </Heading>
      <Flex direction="row" justifyContent="space-between" alignItems="center" mb={4}>
        <AddItem />
        <InputGroup w="300px">
          <InputLeftElement pointerEvents="none">
            <FiSearch />
          </InputLeftElement>
          <Input
            placeholder="Search items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </InputGroup>
      </Flex>
      <ItemsTable searchQuery={searchQuery} />
    </Container>
  )
}