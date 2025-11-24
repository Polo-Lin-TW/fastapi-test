import {
  Badge,
  Button,
  DialogActionTrigger,
  DialogContent,
  DialogHeader,
  DialogRoot,
  DialogTitle,
  HStack,
  IconButton,
  Table,
  TableContainer,
  Tbody,
  Td,
  Th,
  Thead,
  Tr,
  VStack,
} from "@chakra-ui/react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { FaEdit, FaEye, FaPlus, FaTrash } from "react-icons/fa"

import { ItemsService, type ItemPublic } from "@/client"
import type { ApiError } from "@/client/core/ApiError"
import useCustomToast from "@/hooks/useCustomToast"
import { handleError } from "@/utils"
import DeleteItem from "./DeleteItem"
import EditItem from "./EditItem"

interface ItemTableProps {
  searchQuery?: string
}

const ItemsTable = ({ searchQuery }: ItemTableProps) => {
  const [ selectedItem, setSelectedItem] = useState<ItemPublic | null>(null)
  const [ editItem, setEditItem] = useState<ItemPublic | null>(null)
  const [ deleteItem, setDeleteItem] = useState<ItemPublic | null>(null)
  const [ isOpen, setIsOpen] = useState(false)
  const queryClient = useQueryClient()
  const { showSuccessToast, showErrorToast } = useCustomToast()

  const {
    data: items,
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["items", searchQuery],
    queryFn: () => 
      ItemsService.getItems({
        limit: 100, // Consider adding pagination
        skip: 0,
        q: searchQuery,
      }),
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false, // Avoid unnecessary refetching
  })

  const handleView = (item: ItemPublic) => {
    setSelectedItem(item)
    setIsOpen(true)
  }

  const filteredItems = searchQuery
    ? items?.filter(
        (item) =>
          item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (item.description &&
            item.description.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : items

  if (isError) {
    const err = error as ApiError
    return handleError(err)
  }

  return (
    <VStack w="full" h="full" spacing={4}>
      <TableContainer w="full">
        <Table>
          <Thead>
            <Tr>
              <Th>Title</Th>
              <Th>Description</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </Tr>
          </Thead>
          <Tbody>
            {isLoading ? (
              <Tr>
                <Td colSpan={4}>Loading...</Td>
              </Tr>
            ) : filteredItems && filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <Tr key={item.id}>
                  <Td fontWeight="bold">{item.title}</Td>
                  <Td>{item.description}</Td>
                  <Td>
                    <Badge colorScheme={item.owner_id ? "green" : "yellow"}>
                      {item.owner_id ? "Owned" : "Available"}
                    </Badge>
                  </Td>
                  <Td>
                    <HStack spacing={2}>
                      <IconButton
                        aria-label="View item"
                        icon={<FaEye />}
                        size="sm"
                        variant="outline"
                        onClick={() => handleView(item)}
                      />
                      <IconButton
                        aria-label="Edit item"
                        icon={<FaEdit />}
                        size="sm"
                        variant="outline"
                        colorScheme="green"
                        onClick={() => setEditItem(item)}
                        isDisabled={!!item.owner_id} // Disable if already owned
                      />
                      <IconButton
                        aria-label="Delete item"
                        icon={<FaTrash />}
                        size="sm"
                        variant="outline"
                        colorScheme="red"
                        onClick={() => setDeleteItem(item)}
                        isDisabled={!!item.owner_id} // Disable if already owned
                      />
                    </HStack>
                  </Td>
                </Tr>
              ))
            ) : (
              <Tr>
                <Td colSpan={4} textAlign="center">
                  No items found
                </Td>
              </Tr>
            )}
          </Tbody>
        </Table>
      </TableContainer>

      <DialogRoot
        size={{ base: "xs", md: "md" }}
        placement="center"
        open={isOpen}
        onOpenChange={({ open }) => setIsOpen(open)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Item Details</DialogTitle>
          </DialogHeader>
          {selectedItem && (
            <VStack p={4} spacing={3} alignItems="start">
              <HStack>
                <b>Title:</b>
                <span>{selectedItem.title}</span>
              </HStack>
              <HStack>
                <b>Description:</b>
                <span>{selectedItem.description}</span>
              </HStack>
              <HStack>
                <b>Status:</b>
                <Badge colorScheme={selectedItem.owner_id ? "green" : "yellow"}>
                  {selectedItem.owner_id ? "Owned" : "Available"}
                </Badge>
              </HStack>
              {selectedItem.owner_id && (
                <HStack>
                  <b>Owner ID:</b>
                  <span>{selectedItem.owner_id}</span>
                </HStack>
              )}
            </VStack>
          )}
          <DialogActionTrigger asChild>
            <Button variant="outline">Close</Button>
          </DialogActionTrigger>
        </DialogContent>
      </DialogRoot>

      {editItem && (
        <EditItem
          item={editItem}
          onClose={() => setEditItem(null)}
          onUpdate={() => {
            queryClient.invalidateQueries({ queryKey: ["items"] })
            showSuccessToast("Item updated successfully.")
          }}
        />
      )}

      {deleteItem && (
        <DeleteItem
          item={deleteItem}
          onClose={() => setDeleteItem(null)}
          onDelete={() => {
            queryClient.invalidateQueries({ queryKey: ["items"] })
            showSuccessToast("Item deleted successfully.")
          }}
        />
      )}
    </VStack>
  )
}

export default ItemsTable